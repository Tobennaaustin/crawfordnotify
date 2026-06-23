import { ReactionType, ReactionUpdatePayload } from '@crawfordnotify/shared';
import { reactionRepository } from '../../repositories/reaction.repository';
import { announcementRepository } from '../../repositories/announcement.repository';
import { ApiError } from '../../common/errors/ApiError';
import { emitReactionUpdate } from '../../realtime/emitter';

export interface ReactionResult extends ReactionUpdatePayload {
  viewerReaction: ReactionType | null;
}

export const reactionService = {
  /** Toggles or switches a viewer's single reaction, then re-tallies. */
  async react(announcementId: string, userId: string, type: ReactionType): Promise<ReactionResult> {
    const announcement = await announcementRepository.findById(announcementId);
    if (!announcement) throw ApiError.notFound('Announcement not found');

    const existing = await reactionRepository.findForViewer(announcementId, userId);
    let viewerReaction: ReactionType | null = type;

    if (existing && existing.type === type) {
      await reactionRepository.remove(announcementId, userId);
      viewerReaction = null;
    } else {
      await reactionRepository.upsert(announcementId, userId, type);
    }

    const reactionCounts = await reactionRepository.tally(announcementId);
    await announcementRepository.incrementReactions(announcementId, reactionCounts);
    const totalReactions = Object.values(reactionCounts).reduce((a, b) => a + b, 0);

    const payload: ReactionUpdatePayload = { announcementId, reactionCounts, totalReactions };
    emitReactionUpdate(payload);
    return { ...payload, viewerReaction };
  },
};
