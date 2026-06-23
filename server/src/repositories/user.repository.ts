import { Role } from '@crawfordnotify/shared';
import { BaseRepository } from './BaseRepository';
import { UserModel, UserDoc } from '../models';

class UserRepository extends BaseRepository<UserDoc> {
  constructor() {
    super(UserModel);
  }

  findByEmail(email: string): Promise<UserDoc | null> {
    return this.model.findOne({ email: email.toLowerCase() }).exec();
  }

  findByRoles(roles: Role[]): Promise<UserDoc[]> {
    return this.model.find({ role: { $in: roles } }).exec();
  }

  findByDepartments(departmentIds: string[]): Promise<UserDoc[]> {
    return this.model.find({ departmentIds: { $in: departmentIds } }).exec();
  }

  addFcmToken(userId: string, token: string): Promise<UserDoc | null> {
    return this.model
      .findByIdAndUpdate(userId, { $addToSet: { fcmTokens: token } }, { new: true })
      .exec();
  }
}

export const userRepository = new UserRepository();
