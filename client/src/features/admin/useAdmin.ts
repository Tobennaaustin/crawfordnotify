import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "../../lib/queryClient";
import { adminApi, CreateSenderInput } from "./admin.api";

const USERS_KEY = ["admin", "users"];

export const useAdminUsers = () =>
  useQuery({ queryKey: USERS_KEY, queryFn: adminApi.listUsers });

const invalidateUsers = () =>
  queryClient.invalidateQueries({ queryKey: USERS_KEY });

export const useCreateSender = () =>
  useMutation({
    mutationFn: (input: CreateSenderInput) => adminApi.createSender(input),
    onSuccess: invalidateUsers,
  });

export const useVerifyUser = () =>
  useMutation({
    mutationFn: (id: string) => adminApi.verify(id),
    onSuccess: invalidateUsers,
  });

export const useAssignDepartments = () =>
  useMutation({
    mutationFn: ({
      id,
      departmentIds,
    }: {
      id: string;
      departmentIds: string[];
    }) => adminApi.assignDepartments(id, departmentIds),
    onSuccess: invalidateUsers,
  });

export const useCreateDepartment = () =>
  useMutation({
    mutationFn: adminApi.createDepartment,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["departments"] }),
  });
