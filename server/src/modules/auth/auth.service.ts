import {
  AuthResponse,
  AuthUser,
  Role,
  RegisterRequest,
  LoginRequest,
} from "@crawfordnotify/shared";
import { ApiError } from "../../common/errors/ApiError";
import { hashPassword, verifyPassword } from "../../common/utils/password";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../common/utils/jwt";
import { userRepository } from "../../repositories/user.repository";
import { UserDoc, DepartmentModel, UserDepartmentModel } from "../../models";

const toAuthUser = (user: UserDoc): AuthUser => ({
  id: String(user._id),
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
  departmentIds: user.departmentIds.map(String),
});

const issueTokens = (user: UserDoc): AuthResponse => ({
  user: toAuthUser(user),
  accessToken: signAccessToken({
    sub: String(user._id),
    role: user.role,
    verified: user.isVerified,
  }),
  refreshToken: signRefreshToken(String(user._id)),
});

export const authService = {
  async register(input: RegisterRequest): Promise<AuthResponse> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing)
      throw ApiError.conflict("An account with this email already exists");

    const department = await DepartmentModel.findById(input.departmentId);
    if (!department)
      throw ApiError.badRequest("Please select a valid department");

    const user = await userRepository.create({
      fullName: input.fullName,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      role: Role.STUDENT, // public sign-up is always a student
      isVerified: true, // students only read/react; nothing to vet
      departmentIds: [department._id], // denormalized for fast feed scoping
    });

    // Keep the join collection in sync with the denormalized array.
    await UserDepartmentModel.create({
      userId: user._id,
      departmentId: department._id,
    });

    return issueTokens(user);
  },

  async login(input: LoginRequest): Promise<AuthResponse> {
    const user = await userRepository.findByEmail(input.email);
    if (!user) throw ApiError.unauthorized("Invalid email or password");
    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) throw ApiError.unauthorized("Invalid email or password");
    return issueTokens(user);
  },

  async refresh(refreshToken: string): Promise<AuthResponse> {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw ApiError.unauthorized("Invalid or expired refresh token");
    }
    const user = await userRepository.findById(payload.sub);
    if (!user) throw ApiError.unauthorized("User no longer exists");
    return issueTokens(user);
  },

  async me(userId: string): Promise<AuthUser> {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound("User not found");
    return toAuthUser(user);
  },
};

export { toAuthUser };
