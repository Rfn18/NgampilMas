export interface User {
  id: number
  username: string
  nama: string
  email: string
  email_verified_at: string | null
  role: string
  no_telp: string | null
  alamat: string | null
  is_active: boolean
  last_login_at: string | null
}

export interface LoginPayload {
  username: string;
  password: string;
  remember?: boolean;
}

export interface RegisterPayload {
  username: string;
  nama: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface VerifyEmailPayload {
  id: number;
  hash: string;
  expires?: string;
  signature?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface MessageResponse {
  message: string;
}

export interface UpdateProfilePayload {
  nama?: string;
  no_telp?: string;
  alamat?: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}
