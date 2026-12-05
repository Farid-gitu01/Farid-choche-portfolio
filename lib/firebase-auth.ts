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

export interface AdminAuthorizationResult {
  authorized: boolean;
  method?: "custom-claim" | "env-uid-allowlist" | "rtdb-uid-allowlist";
  reasonCode?: string;
  message?: string;
}

function getConfiguredAdminUids(): string[] {
  const raw = process.env.NEXT_PUBLIC_ADMIN_UIDS || "";
  return raw
    .split(",")
    .map((u) => u.trim())
    .filter((u) => u.length > 0 && !u.startsWith("REPLACE_WITH_"));
}

class AuthService {
  private persistenceInitialized = false;
  private persistencePromise: Promise<void> | null = null;

  async initializePersistence(): Promise<void> {
    if (!auth) {
      return;
    }

    if (this.persistenceInitialized) return;
    if (this.persistencePromise) return this.persistencePromise;

    const timeout = new Promise<void>((resolve) => {
      if (typeof window !== "undefined") {
        window.setTimeout(resolve, 1800);
      } else {
        resolve();
      }
    });

    this.persistencePromise = Promise.race([
      setPersistence(auth, browserLocalPersistence)
        .then(() => {
          this.persistenceInitialized = true;
        })
        .catch((error) => {
          console.warn("[Portfolio] Failed to initialize auth persistence:", error);
        }),
      timeout,
    ]).finally(() => {
      this.persistencePromise = null;
    });

    return this.persistencePromise;
  }

  async verifyAdminAuthorization(user: User): Promise<AdminAuthorizationResult> {
    try {
      const tokenResult = await user.getIdTokenResult();
      if (tokenResult?.claims?.admin === true) {
        return { authorized: true, method: "custom-claim" };
      }
    } catch (error) {
      console.warn("[Portfolio Auth] Could not inspect ID token claims:", error);
    }

    const envUids = getConfiguredAdminUids();
    if (envUids.length > 0 && envUids.includes(user.uid)) {
      return { authorized: true, method: "env-uid-allowlist" };
    }

    if (database) {
      try {
        const snap = await get(ref(database, `adminConfig/adminUids/${user.uid}`));
        if (snap.val() === true) {
          return { authorized: true, method: "rtdb-uid-allowlist" };
        }
      } catch (error: unknown) {
        const code = (error as { code?: string })?.code || "";
        console.error("[Portfolio Auth] Admin UID rule check failed:", code, error);
        return {
          authorized: false,
          reasonCode: "auth/admin-rules-check-failed",
          message:
            `Firebase rejected the admin authorization check for UID "${user.uid}". ` +
            "Ensure database.rules.json is deployed and your UID is registered under /adminConfig/adminUids.",
        };
      }
    }

    return {
      authorized: false,
      reasonCode: "auth/unauthorized-admin",
      message:
        `Account (${user.email || user.uid}) is authenticated, but UID "${user.uid}" is not authorized as an admin. ` +
        "Add this UID to /adminConfig/adminUids (or grant custom claim admin: true) and update NEXT_PUBLIC_ADMIN_UIDS if configured.",
    };
  }

  async signIn(email: string, password: string): Promise<User> {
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

    try {
      await this.initializePersistence();

      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const authz = await this.verifyAdminAuthorization(credential.user);
      if (!authz.authorized) {
        await firebaseSignOut(auth).catch(() => undefined);
        throw new FirebaseAuthClientError(
          authz.reasonCode || "auth/unauthorized-admin",
          authz.message || "This account is not authorized as an administrator."
        );
      }

      return credential.user;
    } catch (error: unknown) {
      if (error instanceof FirebaseAuthClientError) {
        throw error;
      }
      const fbError = error as { code?: string; message?: string };
      const code = fbError?.code || "auth/unknown";
      const rawMessage = fbError?.message || "";
      console.error("[Portfolio Auth] Firebase signInWithEmailAndPassword failed:", {
        code,
        rawMessage,
      });
      throw new FirebaseAuthClientError(code, getAuthErrorMessage(code), rawMessage);
    }
  }

  async signOut(): Promise<void> {
    if (!auth) return;

    try {
      await firebaseSignOut(auth);
    } catch {
      throw new Error("Failed to logout");
    }
  }

  getCurrentUser(): User | null {
    if (!auth) return null;
    return auth.currentUser;
  }

  isAuthenticated(): boolean {
    return !!auth?.currentUser;
  }

  subscribe(callback: (user: User | null) => void) {
    if (!auth) {
      callback(null);
      return () => {};
    }

    return onAuthStateChanged(auth, callback);
  }

  onAuthStateChanged(callback: (user: User | null) => void) {
    return this.subscribe(callback);
  }
}

export const authService = new AuthService();

function getAuthErrorMessage(code: string): string {
  const errors: Record<string, string> = {
    "auth/invalid-email": "Invalid email address",
    "auth/invalid-credential":
      "Invalid email or password (account does not exist on this Firebase project or password does not match).",
    "auth/user-disabled": "This account has been disabled",
    "auth/user-not-found": "No Firebase Authentication account found for this email",
    "auth/wrong-password": "Incorrect password",
    "auth/operation-not-allowed":
      "Email/Password authentication is disabled in Firebase Console for this project.",
    "auth/too-many-requests": "Too many login attempts. Please try again later",
    "auth/network-request-failed": "Network connection error",
    "auth/internal-error": "Authentication service error",
  };

  return errors[code] || "Login failed. Please try again.";
}
