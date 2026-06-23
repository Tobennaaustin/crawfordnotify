import { AuthResponse, AuthUser } from "@crawfordnotify/shared";
import { api, unwrap } from "../../lib/api";

export const authApi = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }).then(unwrap<AuthResponse>),
  register: (
    fullName: string,
    email: string,
    password: string,
    departmentId: string,
  ) =>
    api
      .post("/auth/register", { fullName, email, password, departmentId })
      .then(unwrap<AuthResponse>),
  me: () => api.get("/auth/me").then(unwrap<AuthUser>),
};
