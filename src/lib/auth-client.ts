// SalonBook Better Auth client — session-cookie auth, same-origin.
// Next.js proxies /api/* to the API server (see next.config.js), so no
// baseURL is given: the client defaults to this origin, every auth call is
// same-origin, and the session cookie is first-party — it survives even in
// browsers that block third-party cookies.
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({});

// Re-export the Better Auth React helpers so the app uses one client.
export const { useSession, signIn, signUp, signOut, updateUser } = authClient;