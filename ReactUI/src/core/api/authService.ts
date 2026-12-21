import type {
  AssignRoleRequest,
  AuthUser,
  BackendLoginResult,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyOtpRequest,
} from '@/shared/types/contracts';
import { API_ENDPOINTS, STORAGE_KEYS } from '../constants/appConstants';
import { extractUserFromToken } from '../utils/jwtUtils';
import { storageUtils } from '../utils/storageUtils';
import { authClient, unwrapResponse } from './apiClient';

export const authService = {
  async login({ userName, password }: LoginRequest): Promise<LoginResponse> {
    const response = await authClient.post<unknown>(API_ENDPOINTS.AUTH.LOGIN, {
      userName,
      password,
    });
    const result = unwrapResponse<BackendLoginResult>(response, 'Invalid username or password.');
    const token = result?.token;
    if (!token) {
      throw new Error('Authentication server did not return a token.');
    }

    const decodedUser = extractUserFromToken(token);
    const user: AuthUser = {
      id: decodedUser?.id || '',
      email: decodedUser?.email || result?.user || userName,
      name: decodedUser?.name || result?.user || userName,
      roles: decodedUser?.roles || ['CUSTOMER'],
    };

    storageUtils.setAccessToken(token);
    if (result?.refreshToken) {
      storageUtils.setRefreshToken(result.refreshToken);
    }
    storageUtils.setJson<AuthUser>(STORAGE_KEYS.USER, user);

    return { token, refreshToken: result?.refreshToken || null, user };
  },

  async register({
    emailId,
    name,
    phoneNumber,
    password,
    role = 'CUSTOMER',
  }: RegisterRequest): Promise<unknown> {
    const response = await authClient.post<unknown>(API_ENDPOINTS.AUTH.REGISTER, {
      emailId,
      name,
      phoneNumber,
      password,
      role,
    });
    return unwrapResponse<unknown>(response, 'Registration failed.');
  },

  async assignRole({ emailId, role }: AssignRoleRequest): Promise<unknown> {
    const response = await authClient.post<unknown>(API_ENDPOINTS.AUTH.ASSIGN_ROLE, {
      emailId,
      role,
    });
    return unwrapResponse<unknown>(response, 'Role assignment failed.');
  },

  async forgotPassword({ email }: ForgotPasswordRequest): Promise<unknown> {
    const response = await authClient.post<unknown>(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      email,
    });
    return unwrapResponse<unknown>(response, 'Unable to send reset instructions.');
  },

  async verifyOtp({ email, otp }: VerifyOtpRequest): Promise<unknown> {
    const response = await authClient.post<unknown>(API_ENDPOINTS.AUTH.VERIFY_OTP, {
      email,
      otp,
    });
    return unwrapResponse<unknown>(response, 'Invalid or expired OTP.');
  },

  async resetPassword({ email, otp, newPassword }: ResetPasswordRequest): Promise<unknown> {
    const response = await authClient.post<unknown>(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
      email,
      otp,
      newPassword,
    });
    return unwrapResponse<unknown>(response, 'Password reset failed.');
  },

  logout(): void {
    storageUtils.clearAuthSession();
  },
};
