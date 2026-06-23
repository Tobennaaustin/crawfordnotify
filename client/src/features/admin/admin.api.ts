import { Role } from "@crawfordnotify/shared";
import { api, unwrap } from "../../lib/api";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  isVerified: boolean;
  profileImage?: string;
  departmentIds: string[];
}

export interface CreateSenderInput {
  fullName: string;
  email: string;
  password: string;
  role: Role;
  departmentIds: string[];
}

export const adminApi = {
  listUsers: () => api.get("/users?limit=50").then(unwrap<AdminUser[]>),
  createSender: (input: CreateSenderInput) =>
    api.post("/users", input).then(unwrap<AdminUser>),
  verify: (id: string) =>
    api.post(`/users/${id}/verify`).then(unwrap<AdminUser>),
  assignDepartments: (id: string, departmentIds: string[]) =>
    api
      .post(`/users/${id}/departments`, { departmentIds })
      .then(unwrap<AdminUser>),
  createDepartment: (input: {
    name: string;
    code: string;
    description?: string;
  }) => api.post("/departments", input).then(unwrap),
};
