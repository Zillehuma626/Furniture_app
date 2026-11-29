import type { z } from 'zod';

const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

const REQUEST_TIMEOUT_MS = 15000;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** The request reached the server and it answered with a non-2xx status. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** The server answered 2xx but the body was not the shape we expect. */
export class ApiValidationError extends Error {
  readonly issues: string[];

  constructor(path: string, issues: string[]) {
    super(`The server sent an unexpected response for ${path}.`);
    this.name = 'ApiValidationError';
    this.issues = issues;
  }
}

/**
 * Lets AuthContext supply the current token and react to it being rejected,
 * without every call site having to thread a token through by hand.
 */
export type AuthBridge = {
  getToken: () => string | null;
  onUnauthorized: () => void;
};

let authBridge: AuthBridge | null = null;

export function configureAuthBridge(bridge: AuthBridge | null): void {
  authBridge = bridge;
}

export type RequestOptions = {
  body?: unknown;
  /** Send the bearer token when one is stored. Defaults to true. */
  auth?: boolean;
  signal?: AbortSignal;
};

function readErrorMessage(payload: unknown, status: number): string {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    typeof payload.message === 'string' &&
    payload.message.trim() !== ''
  ) {
    return payload.message;
  }

  // Some routes answer with { error: "..." } instead of { message: "..." }.
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'error' in payload &&
    typeof payload.error === 'string' &&
    payload.error.trim() !== ''
  ) {
    return payload.error;
  }

  // express-validator rejects a bad body with { errors: [{ msg, path }] }.
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'errors' in payload &&
    Array.isArray(payload.errors)
  ) {
    const messages = payload.errors
      .map((entry: unknown) =>
        typeof entry === 'object' &&
        entry !== null &&
        'msg' in entry &&
        typeof entry.msg === 'string'
          ? entry.msg
          : null,
      )
      .filter((message): message is string => message !== null);

    if (messages.length > 0) {
      return messages.join('\n');
    }
  }

  return `Request failed (${status}).`;
}

/**
 * Performs one HTTP call and parses the response with `schema`.
 *
 * A schema is required rather than optional: it is what keeps every screen
 * working against typed data instead of `unknown`.
 */
export async function apiRequest<S extends z.ZodType>(
  method: HttpMethod,
  path: string,
  schema: S,
  options: RequestOptions = {},
): Promise<z.infer<S>> {
  if (!apiBaseUrl) {
    throw new Error(
      'The API URL is not configured. Set EXPO_PUBLIC_API_URL in mobile/.env to your backend URL.',
    );
  }

  const { body, auth = true, signal } = options;
  const token = auth ? authBridge?.getToken() ?? null : null;

  // Time out slow requests, and honour a caller-supplied signal (screen unmount).
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort);

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(
        `The server did not respond within ${REQUEST_TIMEOUT_MS / 1000} seconds. Check that the backend is running and that EXPO_PUBLIC_API_URL points at this computer.`,
      );
    }
    throw new Error(
      `Unable to reach the server. Check your connection and that EXPO_PUBLIC_API_URL is correct. (${
        error instanceof Error ? error.message : 'network error'
      })`,
    );
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', onExternalAbort);
  }

  const text = await response.text();

  let payload: unknown = null;
  if (text.trim() !== '') {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      throw new ApiError(
        'The server returned a response that was not JSON.',
        response.status,
      );
    }
  }

  if (!response.ok) {
    // A rejected token means the stored session is no longer usable. Tell
    // AuthContext so it can clear it instead of letting the app keep
    // retrying with a credential the server has already refused.
    if (response.status === 401 && token !== null) {
      authBridge?.onUnauthorized();
    }
    throw new ApiError(readErrorMessage(payload, response.status), response.status);
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiValidationError(
      path,
      parsed.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`),
    );
  }

  return parsed.data as z.infer<S>;
}

export const http = {
  get: <S extends z.ZodType>(path: string, schema: S, options?: RequestOptions) =>
    apiRequest('GET', path, schema, options),

  post: <S extends z.ZodType>(
    path: string,
    body: unknown,
    schema: S,
    options?: RequestOptions,
  ) => apiRequest('POST', path, schema, { ...options, body }),

  put: <S extends z.ZodType>(
    path: string,
    body: unknown,
    schema: S,
    options?: RequestOptions,
  ) => apiRequest('PUT', path, schema, { ...options, body }),

  patch: <S extends z.ZodType>(
    path: string,
    body: unknown,
    schema: S,
    options?: RequestOptions,
  ) => apiRequest('PATCH', path, schema, { ...options, body }),

  delete: <S extends z.ZodType>(path: string, schema: S, options?: RequestOptions) =>
    apiRequest('DELETE', path, schema, options),
};
