import { http } from './http';
import { z } from 'zod';
import { authResponseSchema, userSchema, type AuthResponse } from './schemas';

export type Credentials = {
  email: string;
  password: string;
};

export type Registration = Credentials & {
  name: string;
  phone: string;
  address?: string;
};

/** POST /api/users/login - unauthenticated by definition. */
export function login(credentials: Credentials): Promise<AuthResponse> {
  return http.post('/users/login', credentials, authResponseSchema, { auth: false });
}

/**
 * POST /api/users/register. The backend returns a token here too, but the
 * app deliberately does not sign the user in - it sends them to the login
 * screen, matching the original Flutter flow.
 */
export function register(registration: Registration): Promise<AuthResponse> {
  return http.post('/users/register', registration, authResponseSchema, { auth: false });
}

export type ProfileUpdate = {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
};

const profileResponseSchema = z.object({
  message: z.string().optional(),
  user: userSchema,
});

/**
 * PUT /api/users/me. The Flutter edit screen only wrote to
 * SharedPreferences, so changes never reached the server.
 */
export async function updateProfile(update: ProfileUpdate) {
  const response = await http.put('/users/me', update, profileResponseSchema);
  return response.user;
}
