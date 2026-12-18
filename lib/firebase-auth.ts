import { auth, database } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  type User,
} from "firebase/auth";
import { get, ref } from "firebase/database";

export type AppRole = "admin" | "learner";

export class FirebaseAuthClientError extends Error {
  readonly code: string;
  readonly rawMessage: string;

  constructor(code: string, message: string, rawMessage = "") {
    super(message);
    this.name = "FirebaseAuthClientError";
    this.code = code || "auth/unknown";
    this.rawMessage = rawMessage;
  }
}

export interface RoleAuthorizationResult {
  authorized: boolean;
  role?: AppRole;
  reasonCode?: string;
  message?: string;
}

export type AdminAuthorizationResult = RoleAuthorizationResult;

function extractDbErrorCode(error: unknown): string {
  if (!error || typeof error !== "object") return "database/unknown";
  const maybe = error as { code?: unknown; message?: unknown };
  if (typeof maybe.code === "string" && maybe.code.trim().length > 0) {
    return maybe.code.trim();
  }
  const msg = typeof maybe.message === "string" ? maybe.message.toLowerCase() : "";
  if (msg.includes("permission denied") || msg.includes("permission_denied")) {
    return "database/permission-denied";
  }
  if (msg.includes("network") || msg.includes("offline")) {
    return "database/network-error";
  }
  return "database/unknown";
}

class AuthService {
  private persistencePromise: Promise<void> | null = null;

  initializePersistence(): Promise<void> {
    if (!auth) return Promise.resolve();
    if (!this.persistencePromise) {
      this.persistencePromise = setPersistence(auth, browserLocalPersistence).catch(
        (error) => {
          console.warn("[Portfolio] Failed to initialize auth persistence:", error);
          this.persistencePromise = null;
        }
      );
    }
    return this.persistencePromise;
  }

  async waitForAuthReady(): Promise<void> {
    if (!auth) return;
    try {
      await auth.authStateReady();
    } catch {
      // Fall back to onAuthStateChanged listener if authStateReady rejects
    }
  }

  /**
   * Resolves the authenticated user's role strictly from Firebase RTDB UID registrations:
   * - Admin only (`/adminConfig/adminUids/<uid> === true`): role = 'admin'
   * - Learner only (`/learnerConfig/learnerUids/<uid> === true`): role = 'learner'
   * - Both roles: rejects with `auth/role-conflict`
   * - Neither role: rejects with `auth/unauthorized-role`
   */
  async resolveUserRole(user: User): Promise<RoleAuthorizationResult> {
    if (!database) {
      return {
        authorized: false,
        reasonCode: "auth/db-unavailable",
        message:
          "Firebase Realtime Database is not initialized, so authorization cannot be verified.",
      };
    }

    const adminPath = `adminConfig/adminUids/${user.uid}`;
    const learnerPath = `learnerConfig/learnerUids/${user.uid}`;

    try {
      const [adminSnap, learnerSnap] = await Promise.all([
        get(ref(database, adminPath)),
        get(ref(database, learnerPath)),
      ]);
      const isAdminListed = adminSnap.val() === true;
      const isLearnerListed = learnerSnap.val() === true;

      if (isAdminListed && isLearnerListed) {
        return {
          authorized: false,
          reasonCode: "auth/role-conflict",
          message:
            `Role configuration error: UID "${user.uid}" is registered under both /adminConfig/adminUids and /learnerConfig/learnerUids. Contact the administrator to fix this role conflict.`,
        };
      }

      if (isAdminListed) {
        return { authorized: true, role: "admin" };
      }

      if (isLearnerListed) {
        return { authorized: true, role: "learner" };
      }

      return {
        authorized: false,
        reasonCode: "auth/unauthorized-role",
        message: `Account (${user.email || user.uid}) is not authorized as an Admin or Learner.`,
      };
    } catch (error: unknown) {
      const code = extractDbErrorCode(error);
      console.error("[Portfolio Auth] UID role check failed:", code, error);
      return {
        authorized: false,
        reasonCode: "auth/rules-check-failed",
        message:
          `Firebase rejected the UID role check (${code}). Verify RTDB security rules allow the signed-in user to read their role entry.`,
      };
    }
  }

  /**
   * Verifies that the user holds the exact expected role via `resolveUserRole()`.
   */
  async verifyRoleAuthorization(
    user: User,
    role: AppRole
  ): Promise<RoleAuthorizationResult> {
    const resolved = await this.resolveUserRole(user);

    if (!resolved.authorized) {
      if (resolved.reasonCode === "auth/unauthorized-role") {
        return {
          authorized: false,
          reasonCode:
            role === "admin" ? "auth/unauthorized-admin" : "auth/unauthorized-learner",
          message:
            role === "admin"
              ? `Account (${user.email || user.uid}) is not registered under /adminConfig/adminUids/${user.uid}.`
              : `Account (${user.email || user.uid}) is not registered under /learnerConfig/learnerUids/${user.uid}.`,
        };
      }
      if (resolved.reasonCode === "auth/rules-check-failed") {
        return {
          authorized: false,
          reasonCode:
            role === "admin"
              ? "auth/admin-rules-check-failed"
              : "auth/learner-rules-check-failed",
          message: resolved.message,
        };
      }
      return resolved;
    }

    if (resolved.role !== role) {
      return {
        authorized: false,
        reasonCode:
          role === "admin" ? "auth/learner-not-admin" : "auth/unauthorized-learner",
        message:
          role === "admin"
            ? "Learner accounts cannot access the Admin Dashboard. Sign in at /login instead."
            : "Admin accounts cannot access the Learner Dashboard. Sign in at /login instead.",
      };
    }

    return { authorized: true, role };
  }

  private async authenticateCredentials(
    email: string,
    password: string
  ): Promise<User> {
    if (!auth) {
      throw new FirebaseAuthClientError(
        "auth/not-configured",
        "Firebase Authentication is not configured in environment variables."
      );
    }

    if (!email?.trim()) {
      throw new FirebaseAuthClientError("auth/missing-email", "Email is required.");
    }

    if (!password?.trim()) {
      throw new FirebaseAuthClientError("auth/missing-password", "Password is required.");
    }

    await this.initializePersistence();
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );
    return credential.user;
  }

  async signInAuto(
    email: string,
    password: string
  ): Promise<{ user: User; role: AppRole }> {
    try {
      const user = await this.authenticateCredentials(email, password);
      const resolved = await this.resolveUserRole(user);

      if (!resolved.authorized || !resolved.role) {
        await firebaseSignOut(auth!).catch(() => undefined);
        throw new FirebaseAuthClientError(
          resolved.reasonCode || "auth/unauthorized-role",
          resolved.message || "This account is not authorized."
        );
      }

      return { user, role: resolved.role };
    } catch (error: unknown) {
      if (error instanceof FirebaseAuthClientError) {
        throw error;
      }
      const fbError = error as { code?: string; message?: string };
      const code = fbError?.code || "auth/unknown";
      const rawMessage = fbError?.message || "";
      console.error("[Portfolio Auth] Firebase sign-in failed:", {
        code,
        rawMessage,
      });
      throw new FirebaseAuthClientError(code, getAuthErrorMessage(code), rawMessage);
    }
  }

  private async signInWithRole(
    email: string,
    password: string,
    role: AppRole
  ): Promise<User> {
    try {
      const user = await this.authenticateCredentials(email, password);
      const authz = await this.verifyRoleAuthorization(user, role);

      if (!authz.authorized) {
        await firebaseSignOut(auth!).catch(() => undefined);
        throw new FirebaseAuthClientError(
          authz.reasonCode ||
            (role === "admin" ? "auth/unauthorized-admin" : "auth/unauthorized-learner"),
          authz.message || "This account is not authorized for this dashboard."
        );
      }

      return user;
    } catch (error: unknown) {
      if (error instanceof FirebaseAuthClientError) {
        throw error;
      }
      const fbError = error as { code?: string; message?: string };
      const code = fbError?.code || "auth/unknown";
      const rawMessage = fbError?.message || "";
      console.error(`[Portfolio Auth] Firebase ${role} sign-in failed:`, {
        code,
        rawMessage,
      });
      throw new FirebaseAuthClientError(code, getAuthErrorMessage(code), rawMessage);
    }
  }

  signIn(email: string, password: string): Promise<User> {
    return this.signInWithRole(email, password, "admin");
  }

  signInLearner(email: string, password: string): Promise<User> {
    return this.signInWithRole(email, password, "learner");
  }

  async signOut(): Promise<void> {
    if (!auth) return;
    await firebaseSignOut(auth);
  }

  getCurrentUser(): User | null {
    return auth?.currentUser ?? null;
  }

  isAuthenticated(): boolean {
    return Boolean(auth?.currentUser);
  }

  onAuthStateChanged(callback: (user: User | null) => void) {
    if (!auth) {
      callback(null);
      return () => {};
    }
    return onAuthStateChanged(auth, callback);
  }
}

export const authService = new AuthService();

function getAuthErrorMessage(code: string): string {
  const errors: Record<string, string> = {
    "auth/invalid-email": "Invalid email address.",
    "auth/invalid-credential":
      "Invalid email or password for this Firebase project.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/user-not-found": "No Firebase Authentication account found for this email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/id-token-expired": "Your session expired. Please sign in again.",
    "auth/user-token-expired": "Your session expired. Please sign in again.",
    "auth/operation-not-allowed":
      "Email/Password authentication is disabled in Firebase Console.",
    "auth/too-many-requests": "Too many login attempts. Please try again later.",
    "auth/network-request-failed": "Network connection error.",
    "auth/internal-error": "Authentication service error.",
  };

  return errors[code] || "Login failed. Please try again.";
}
