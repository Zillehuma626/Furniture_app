const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

const REQUEST_TIMEOUT_MS = 15000;

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function errorMessage(payload: unknown, status: number): string {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    typeof payload.message === 'string' &&
    payload.message.trim() !== ''
  ) {
    return payload.message;
  }

  // express-validator rejects a bad register/login body with
  // { errors: [{ msg, path, ... }] } and no `message` field, so without this
  // the user would only ever see "Request failed (400)."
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

async function request(
  method: Method,
  path: string,
  body?: unknown,
  token?: string,
): Promise<unknown> {
  if (!apiBaseUrl) {
    throw new Error(
      'The API URL is not configured. Set EXPO_PUBLIC_API_URL in mobile/.env to your backend URL.',
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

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
  }

  const text = await response.text();

  let payload: unknown = null;
  if (text.trim() !== '') {
    try {
      payload = JSON.parse(text) as unknown;
    } catch (error) {
      throw new Error(
        `The server returned an invalid response: ${
          error instanceof Error ? error.message : 'invalid JSON'
        }`,
      );
    }
  }

  if (!response.ok) {
    throw new ApiError(errorMessage(payload, response.status), response.status);
  }

  return payload;
}

export function getApi(path: string, token?: string): Promise<unknown> {
  return request('GET', path, undefined, token);
}

export function postApi(path: string, body: unknown, token?: string): Promise<unknown> {
  return request('POST', path, body, token);
}

export function putApi(path: string, body: unknown, token?: string): Promise<unknown> {
  return request('PUT', path, body, token);
}

export function patchApi(path: string, body: unknown, token?: string): Promise<unknown> {
  return request('PATCH', path, body, token);
}

export function deleteApi(path: string, token?: string): Promise<unknown> {
  return request('DELETE', path, undefined, token);
}
