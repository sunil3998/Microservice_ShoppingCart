import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { authService } from '@/core/api/authService';
import { STORAGE_KEYS } from '@/core/constants/appConstants';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import { extractUserFromToken, isTokenExpired } from '@/core/utils/jwtUtils';
import { storageUtils } from '@/core/utils/storageUtils';
import type {
  AuthState,
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyOtpRequest,
} from '@/shared/types/contracts';

function loadInitialAuthState(): Pick<AuthState, 'user' | 'token' | 'isAuthenticated'> {
  const token = storageUtils.getAccessToken();
  if (!token || isTokenExpired(token)) {
    storageUtils.clearAuthSession();
    return {
      user: null,
      token: null,
      isAuthenticated: false,
    };
  }

  const storedUser = storageUtils.getJson<AuthUser | null>(STORAGE_KEYS.USER, null);
  const decodedUser = extractUserFromToken(token);
  const user = storedUser || decodedUser;

  return {
    user,
    token,
    isAuthenticated: Boolean(token && user),
  };
}

export const loginUser = createAsyncThunk<LoginResponse, LoginRequest, { rejectValue: string }>(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Login failed.'));
    }
  },
);

export const registerUser = createAsyncThunk<unknown, RegisterRequest, { rejectValue: string }>(
  'auth/registerUser',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.register(payload);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Registration failed.'));
    }
  },
);

export const requestPasswordReset = createAsyncThunk<
  unknown,
  ForgotPasswordRequest,
  { rejectValue: string }
>('auth/requestPasswordReset', async (payload, { rejectWithValue }) => {
  try {
    return await authService.forgotPassword(payload);
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to request password reset.'));
  }
});

export const verifyResetOtp = createAsyncThunk<unknown, VerifyOtpRequest, { rejectValue: string }>(
  'auth/verifyResetOtp',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.verifyOtp(payload);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'OTP verification failed.'));
    }
  },
);

export const confirmPasswordReset = createAsyncThunk<
  unknown,
  ResetPasswordRequest,
  { rejectValue: string }
>('auth/confirmPasswordReset', async (payload, { rejectWithValue }) => {
  try {
    return await authService.resetPassword(payload);
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Password reset failed.'));
  }
});

const initial = loadInitialAuthState();

const initialState: AuthState = {
  user: initial.user,
  token: initial.token,
  isAuthenticated: initial.isAuthenticated,
  isLoading: false,
  error: null,
  resetEmail: '',
  isOtpVerified: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logoutUser(state) {
      authService.logout();
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    setResetEmail(state, action: PayloadAction<string>) {
      state.resetEmail = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Login failed.';
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Registration failed.';
      })
      .addCase(verifyResetOtp.fulfilled, (state) => {
        state.isOtpVerified = true;
      });
  },
});

export const { logoutUser, clearAuthError, setResetEmail } = authSlice.actions;
export const selectAuth = (state: { auth: AuthState }): AuthState => state.auth;
export const selectCurrentUser = (state: { auth: AuthState }): AuthUser | null => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }): boolean =>
  state.auth.isAuthenticated;
export const selectIsAdmin = (state: { auth: AuthState }): boolean =>
  Boolean(state.auth.user?.roles?.includes('ADMIN'));

export default authSlice.reducer;
