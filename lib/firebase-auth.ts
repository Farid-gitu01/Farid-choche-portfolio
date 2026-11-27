import { auth } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  User,
} from "firebase/auth";

class AuthService {
  private persistenceInitialized = false;
  private persistencePromise: Promise<void> | null = null;

  async initializePersistence(): Promise<void> {
    if (!auth) {
      return;
    }

    if (this.persistenceInitialized) return;
    if (this.persistencePromise) return this.persistencePromise;

    this.persistencePromise = setPersistence(auth, browserLocalPersistence)
      .then(() => {
        this.persistenceInitialized = true;
      })
      .catch((error) => {
        console.warn("[Portfolio] Failed to initialize auth persistence:", error);
      })
      .finally(() => {
        this.persistencePromise = null;
      });

    return this.persistencePromise;
  }

  async signIn(email: string, password: string): Promise<User> {
    if (!auth) {
      throw new Error("Firebase Authentication is not configured");
    }

    if (!email?.trim()) {
      throw new Error("Email is required");
    }

    if (!password?.trim()) {
      throw new Error("Password is required");
    }

    try {
      await this.initializePersistence();

      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      return credential.user;
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || "";
      throw new Error(getAuthErrorMessage(code));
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
    "auth/invalid-credential": "Invalid email or password",
    "auth/user-disabled": "This account has been disabled",
    "auth/user-not-found": "Account not found",
    "auth/wrong-password": "Invalid email or password",
    "auth/too-many-requests": "Too many login attempts. Please try again later",
    "auth/network-request-failed": "Network connection error",
    "auth/internal-error": "Authentication service error",
  };

  return errors[code] || "Login failed. Please try again.";
}
