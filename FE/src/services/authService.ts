import { apiClient } from "@/lib/apiClient";
import type { LoginRequest, LoginResponse } from "@/types/auth";

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    return apiClient.post("/auth/login", data);
  },

  logout: async (): Promise<void> => {
    return apiClient.post("/auth/logout");
  },
};
