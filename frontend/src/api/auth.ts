import { http } from "@/lib/http";
import type {
  AuthResponse,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  MessageResponse,
  RegisterPayload,
  ResetPasswordPayload,
  UpdateProfilePayload,
  User,
  VerifyEmailPayload,
} from "@/types/auth-types";

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const response = await http.post<{ data: AuthResponse }>(
    "/login",
    payload,
  );
  return response.data.data;
}

export async function register(
  payload: RegisterPayload,
): Promise<AuthResponse> {
  const response = await http.post<{ data: AuthResponse }>(
    "/register",
    payload,
  );
  return response.data.data;
}

export async function logout(): Promise<void> {
  await http.post("/logout");
}

export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<MessageResponse> {
  const response = await http.post<MessageResponse>(
    "/forgot-password",
    payload,
  );
  return response.data;
}

export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<MessageResponse> {
  const response = await http.post<MessageResponse>(
    "/reset-password",
    payload,
  );
  return response.data;
}

export async function verifyEmail(
  payload: VerifyEmailPayload,
): Promise<MessageResponse> {
  const response = await http.post<MessageResponse>(
    "/verify-email",
    payload,
  );
  return response.data;
}

export async function updateProfile(
  payload: UpdateProfilePayload,
): Promise<User> {
  const response = await http.put<{ data: User }>("/me", payload);
  return response.data.data;
}

export async function changePassword(
  payload: ChangePasswordPayload,
): Promise<MessageResponse> {
  const response = await http.put<MessageResponse>("/me/password", payload);
  return response.data;
}

export async function getMe(): Promise<User> {
  const response = await http.get<{ data: User }>('/user')
  return response.data.data
}
