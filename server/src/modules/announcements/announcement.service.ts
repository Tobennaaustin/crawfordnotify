import { FilterQuery } from "mongoose";
import { Types } from "mongoose";
import {
  AnnouncementDTO,
  AnnouncementStatus,
  Audience,
  AudienceType,
  Permission,
  ReactionType,
  Role,
  Notification as NotificationContract,
  hasPermission,
  isSenderRole,
  CreateAnnouncementRequest,
  UpdateAnnouncementRequest,
  AnnouncementFilters,
} from "@crawfordnotify/shared";
import { ApiError } from "../../common/errors/ApiError";
import { resolvePagination, buildMeta } from "../../common/utils/pagination";
import { AuthPrincipal } from "../../types/express";
import {
  AnnouncementModel,
  AnnouncementDoc,
  AnnouncementRecipientModel,
  AnnouncementViewModel,
  DepartmentModel,
  UserDoc,
} from "../../models";
import { announcementRepository } from "../../repositories/announcement.repository";
import { reactionRepository } from "../../repositories/reaction.repository";
import { bookmarkRepository } from "../../repositories/bookmark.repository";
import { notificationRepository } from "../../repositories/notification.repository";
import { userRepository } from "../../repositories/user.repository";
import { notificationDispatcher } from "../../providers/NotificationDispatcher";
import {
  emitAnnouncementNew,
  emitNotification,
  emitViewUpdate,
} from "../../realtime/emitter";
import { audienceToRooms } from "../../realtime/rooms";
import { toAnnouncementDTO, buildSenderSummary } from "./announcement.mapper";
import { resolveRecipients } from "./announcement.audience";

const canModify = (doc: AnnouncementDoc, principal: AuthPrincipal): boolean =>
  String(doc.senderId) === principal.id ||
  hasPermission(principal.role, Permission.ANNOUNCEMENT_MODERATE);

/** Builds a fully-populated sender summary for a single sender id. */
const senderSummaryFor = async (senderId: string) => {
  const user = await userRepository.findById(senderId);
  if (!user) throw ApiError.notFound("Sender not found");
  const departments = await DepartmentModel.find({
    _id: { $in: user.departmentIds },
  }).exec();
  return buildSenderSummary(
    {
      id: String(user._id),
      fullName: user.fullName,
      role: user.role,
      isVerified: user.isVerified,
      profileImage: user.profileImage,
    },
    departments,
  );
};

export const announcementService = {
  /** Publishes (or schedules) an announcement and fans it out. */
  async create(
    senderId: string,
    input: CreateAnnouncementRequest,
  ): Promise<AnnouncementDTO> {
    const scheduled = Boolean(
      input.publishAt && new Date(input.publishAt) > new Date(),
    );
    const doc = await announcementRepository.create({
      senderId: new Types.ObjectId(senderId),
      title: input.title,
      body: input.body,
      category: input.category,
      priority: input.priority,
      audience: input.audience as AnnouncementDoc["audience"],
      attachments: input.attachments ?? [],
      status: scheduled
        ? AnnouncementStatus.SCHEDULED
        : AnnouncementStatus.PUBLISHED,
      publishAt: input.publishAt ? new Date(input.publishAt) : undefined,
      publishedAt: scheduled ? undefined : new Date(),
    });

    if (!scheduled) await this.fanOut(doc);
    return this.present(doc, senderId);
  },

  /** The publish lifecycle: recipients -> notifications -> realtime -> channels. */
  async fanOut(doc: AnnouncementDoc): Promise<void> {
    const announcementId = String(doc._id);
    const audience = doc.audience as unknown as Audience;
    const targets = await resolveRecipients(audience, String(doc.senderId));

    if (targets.length) {
      await AnnouncementRecipientModel.insertMany(
        targets.map((t) => ({ announcementId, userId: t.userId })),
        { ordered: false },
      ).catch(() => undefined);

      const notifications = await notificationRepository.insertMany(
        targets.map((t) => ({ userId: t.userId, announcementId })),
      );
      notifications.forEach((n) =>
        emitNotification(
          String(n.userId),
          n.toJSON() as unknown as NotificationContract,
        ),
      );
    }

    const sender = await senderSummaryFor(String(doc.senderId));
    const dto = toAnnouncementDTO(doc, sender, null, false);
    emitAnnouncementNew(audienceToRooms(audience), dto);

    // Push + email run in the background; never block the request.
    void notificationDispatcher.dispatch(targets, {
      title: doc.title,
      body: doc.body,
      announcementId,
      senderName: sender.fullName,
      senderRole: sender.role,
      senderDepartments: sender.departments.map((d) => `${d.code} — ${d.name}`),
      senderVerified: sender.isVerified,
      category: doc.category,
      priority: doc.priority,
    });
  },

  async feed(viewerId: string, filters: AnnouncementFilters) {
    const { page, limit, skip } = resolvePagination(filters);
    const viewer = await userRepository.findById(viewerId);
    if (!viewer) throw ApiError.notFound("User not found");

    // Combine the explicit URL filters with the viewer's visibility scope.
    const base = buildFeedFilter(filters);
    const visibility = buildVisibilityFilter(viewer);
    const filter = visibility ? { $and: [base, visibility] } : base;

    const { items, total } = await announcementRepository.paginate(
      filter,
      skip,
      limit,
    );
    const data = await this.presentMany(items, viewerId);
    return { data, meta: buildMeta(page, limit, total) };
  },

  async getOne(viewerId: string, id: string): Promise<AnnouncementDTO> {
    const doc = await announcementRepository.findById(id);
    if (!doc) throw ApiError.notFound("Announcement not found");
    return this.present(doc, viewerId);
  },

  async update(
    id: string,
    principal: AuthPrincipal,
    input: UpdateAnnouncementRequest,
  ) {
    const doc = await announcementRepository.findById(id);
    if (!doc) throw ApiError.notFound("Announcement not found");
    if (!canModify(doc, principal))
      throw ApiError.forbidden("You can only edit your own announcements");
    Object.assign(doc, input);
    await doc.save();
    return this.present(doc, principal.id);
  },

  async remove(id: string, principal: AuthPrincipal) {
    const doc = await announcementRepository.findById(id);
    if (!doc) throw ApiError.notFound("Announcement not found");
    if (!canModify(doc, principal))
      throw ApiError.forbidden("You can only delete your own announcements");
    doc.status = AnnouncementStatus.ARCHIVED;
    doc.archivedAt = new Date();
    await doc.save();
    return { id, archived: true };
  },

  async markViewed(id: string, userId: string) {
    try {
      await AnnouncementViewModel.create({ announcementId: id, userId });
      const updated = await AnnouncementModel.findByIdAndUpdate(
        id,
        { $inc: { viewCount: 1, readCount: 1 } },
        { new: true },
      );
      if (updated) {
        emitViewUpdate({
          announcementId: id,
          viewCount: updated.viewCount,
          readCount: updated.readCount,
        });
      }
    } catch {
      // Duplicate view from the same user: already counted, ignore.
    }
    return { counted: true };
  },

  async analytics(id: string, principal: AuthPrincipal) {
    const doc = await announcementRepository.findById(id);
    if (!doc) throw ApiError.notFound("Announcement not found");
    if (!canModify(doc, principal)) throw ApiError.forbidden();
    const recipients = await AnnouncementRecipientModel.countDocuments({
      announcementId: id,
    });
    const totalReactions = Object.values(doc.reactionCounts).reduce(
      (a, b) => a + b,
      0,
    );
    return {
      announcementId: id,
      views: doc.viewCount,
      reads: doc.readCount,
      recipients,
      totalReactions,
      reactionCounts: doc.reactionCounts,
    };
  },

  // ----- presentation helpers -----

  async present(
    doc: AnnouncementDoc,
    viewerId: string,
  ): Promise<AnnouncementDTO> {
    const sender = await senderSummaryFor(String(doc.senderId));
    const [reaction, bookmark] = await Promise.all([
      reactionRepository.findForViewer(String(doc._id), viewerId),
      bookmarkRepository.findForViewer(String(doc._id), viewerId),
    ]);
    return toAnnouncementDTO(
      doc,
      sender,
      (reaction?.type as ReactionType) ?? null,
      Boolean(bookmark),
    );
  },

  async presentMany(
    docs: AnnouncementDoc[],
    viewerId: string,
  ): Promise<AnnouncementDTO[]> {
    if (!docs.length) return [];
    const announcementIds = docs.map((d) => String(d._id));
    const senderIds = [...new Set(docs.map((d) => String(d.senderId)))];

    const [users, viewerReactions, bookmarkedSet] = await Promise.all([
      userRepository.find({ _id: { $in: senderIds } }),
      reactionRepository.find({
        announcementId: { $in: announcementIds },
        userId: viewerId,
      }),
      bookmarkRepository.bookmarkedIds(viewerId, announcementIds),
    ]);

    const deptIds = [
      ...new Set(users.flatMap((u) => u.departmentIds.map(String))),
    ];
    const departments = await DepartmentModel.find({
      _id: { $in: deptIds },
    }).exec();
    const deptById = new Map(departments.map((d) => [String(d._id), d]));

    const senderById = new Map(
      users.map((u) => [
        String(u._id),
        buildSenderSummary(
          {
            id: String(u._id),
            fullName: u.fullName,
            role: u.role,
            isVerified: u.isVerified,
            profileImage: u.profileImage,
          },
          u.departmentIds
            .map(String)
            .map((id) => deptById.get(id))
            .filter(Boolean) as never,
        ),
      ]),
    );

    const reactionByAnnouncement = new Map(
      viewerReactions.map((r) => [
        String(r.announcementId),
        r.type as ReactionType,
      ]),
    );

    return docs.map((doc) =>
      toAnnouncementDTO(
        doc,
        senderById.get(String(doc.senderId))!,
        reactionByAnnouncement.get(String(doc._id)) ?? null,
        bookmarkedSet.has(String(doc._id)),
      ),
    );
  },
};

const buildFeedFilter = (
  filters: AnnouncementFilters,
): FilterQuery<AnnouncementDoc> => {
  const filter: FilterQuery<AnnouncementDoc> = {};
  if (filters.senderId) filter.senderId = filters.senderId;
  if (filters.category) filter.category = filters.category;
  if (filters.q) Object.assign(filter, { $text: { $search: filters.q } });
  if (filters.departmentId) {
    Object.assign(filter, {
      $or: [
        { "audience.departmentIds": filters.departmentId },
        { "audience.type": "all" },
        { "audience.type": "all_students" },
      ],
    });
  }
  if (filters.from || filters.to) {
    const range: Record<string, Date> = {};
    if (filters.from) range.$gte = new Date(filters.from);
    if (filters.to) range.$lte = new Date(filters.to);
    filter.publishedAt = range;
  }
  return filter;
};

/**
 * Restricts what a viewer is allowed to see in their feed.
 * Senders and staff see everything (null = no restriction). A student sees
 * only announcements addressed to: everyone, all students, their own
 * department(s), or their own role.
 */
const buildVisibilityFilter = (
  viewer: UserDoc,
): FilterQuery<AnnouncementDoc> | null => {
  if (isSenderRole(viewer.role)) return null;

  const departmentIds = viewer.departmentIds.map(String);
  return {
    $or: [
      { "audience.type": AudienceType.ALL },
      { "audience.type": AudienceType.ALL_STUDENTS },
      {
        "audience.type": AudienceType.DEPARTMENTS,
        "audience.departmentIds": { $in: departmentIds },
      },
      {
        "audience.type": AudienceType.ROLES,
        "audience.roles": { $in: [viewer.role, Role.STUDENT] },
      },
    ],
  };
};
