import { Role, SenderSummary } from '@crawfordnotify/shared';
import { ApiError } from '../../common/errors/ApiError';
import { hashPassword } from '../../common/utils/password';
import { userRepository } from '../../repositories/user.repository';
import { UserModel, UserDepartmentModel, DepartmentModel, UserDoc } from '../../models';
import { resolvePagination, buildMeta } from '../../common/utils/pagination';
import { buildSenderSummary } from '../announcements/announcement.mapper';

const publicUser = (u: UserDoc) => ({
  id: String(u._id),
  fullName: u.fullName,
  email: u.email,
  role: u.role,
  isVerified: u.isVerified,
  profileImage: u.profileImage,
  departmentIds: u.departmentIds.map(String),
});

/** Keeps the user_departments join collection and the denormalized array in sync. */
const syncDepartments = async (userId: string, departmentIds: string[]): Promise<void> => {
  await UserDepartmentModel.deleteMany({ userId });
  if (departmentIds.length) {
    await UserDepartmentModel.insertMany(departmentIds.map((departmentId) => ({ userId, departmentId })));
  }
  await UserModel.findByIdAndUpdate(userId, { departmentIds });
};

export const userService = {
  async list(query: { page?: string; limit?: string; role?: Role }) {
    const { page, limit, skip } = resolvePagination(query);
    const filter = query.role ? { role: query.role } : {};
    const [items, total] = await Promise.all([
      UserModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
      UserModel.countDocuments(filter).exec(),
    ]);
    return { items: items.map(publicUser), meta: buildMeta(page, limit, total) };
  },

  async createSender(input: {
    fullName: string;
    email: string;
    password: string;
    role: Role;
    departmentIds: string[];
  }) {
    if (input.role === Role.STUDENT) throw ApiError.badRequest('Use sign-up to create student accounts');
    const existing = await userRepository.findByEmail(input.email);
    if (existing) throw ApiError.conflict('An account with this email already exists');
    const user = await userRepository.create({
      fullName: input.fullName,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      role: input.role,
      isVerified: true,
    });
    await syncDepartments(String(user._id), input.departmentIds);
    const fresh = await userRepository.findById(String(user._id));
    return publicUser(fresh!);
  },

  async verify(userId: string) {
    const user = await userRepository.updateById(userId, { isVerified: true });
    if (!user) throw ApiError.notFound('User not found');
    return publicUser(user);
  },

  async assignDepartments(userId: string, departmentIds: string[]) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    await syncDepartments(userId, departmentIds);
    const fresh = await userRepository.findById(userId);
    return publicUser(fresh!);
  },

  async registerFcmToken(userId: string, token: string) {
    await userRepository.addFcmToken(userId, token);
    return { registered: true };
  },

  /** Builds the verified-sender summary used on announcement cards. */
  async senderSummary(userId: string): Promise<SenderSummary> {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('Sender not found');
    const departments = await DepartmentModel.find({ _id: { $in: user.departmentIds } }).exec();
    return buildSenderSummary({ ...publicUser(user), id: String(user._id) } as never, departments);
  },
};
