interface ErrorPayloadShape {
  message?: string;
  Message?: string;
  title?: string;
  errors?: string[] | Record<string, string[]>;
}

interface AxiosLikeError {
  message?: string;
  response?: {
    data?: unknown;
  };
}

export function extractErrorMessage(
  error: unknown,
  fallback = 'An unexpected error occurred.',
): string {
  if (!error) return fallback;
  if (typeof error === 'string') return error;

  const errObj = error as AxiosLikeError;
  const responseData = errObj.response?.data;

  if (typeof responseData === 'string' && responseData.trim()) {
    return responseData;
  }

  if (responseData && typeof responseData === 'object') {
    const data = responseData as ErrorPayloadShape;
    if (data.message) return data.message;
    if (data.Message) return data.Message;
    if (data.title) return data.title;
    if (Array.isArray(data.errors)) {
      return data.errors.join(', ');
    }
    if (data.errors && typeof data.errors === 'object') {
      const firstError = Object.values(data.errors).flat()[0];
      if (firstError) return String(firstError);
    }
  }

  return errObj.message || fallback;
}
