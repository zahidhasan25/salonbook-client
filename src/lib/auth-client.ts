// SalonBook Better Auth client — session-cookie auth against the API server.
// NEXT_PUBLIC_API_URL is the API base (…/api); Better Auth lives at the server
// ORIGIN, so the trailing "/api" is stripped here. Default: http://localhost:5000
import { createAuthClient } from 'better-auth/react';

function authOrigin(): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  return apiUrl.replace(/\/api\/?$/, '') || 'http://localhost:5000';
}

export const AUTH_ORIGIN = authOrigin();

export const authClient = createAuthClient({ baseURL: AUTH_ORIGIN });

// Re-export the Better Auth React helpers so the app uses one client.
export const { useSession, signIn, signUp, signOut, updateUser } = authClient;
