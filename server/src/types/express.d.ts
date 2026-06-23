import { Role } from "@crawfordnotify/shared";

export interface AuthPrincipal {
  id: string;
  role: Role;
  isVerified: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: import("./express").AuthPrincipal;
    }
  }
}
