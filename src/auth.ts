import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginCredentialsSchema } from "@/lib/validators";
import {
  consumeRateLimit,
  getClientFingerprint,
  resetRateLimit,
} from "@/lib/rate-limit";

const LOGIN_MAX_ATTEMPTS_PER_ACCOUNT = 6;
const LOGIN_MAX_ATTEMPTS_PER_IP = 20;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

// Dummy bcrypt hash for constant-time comparison when the email does not exist
const DUMMY_PASSWORD_HASH =
  "$2b$12$CwTycUXWue0Thq9StjUM0uJ8uT.wM0tG5d2F6w2H7q0P8r9s1t2uW";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 12, // 12 hours
    updateAge: 60 * 60, // 1 hour
  },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-mitzuki.session-token"
          : "mitzuki.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    Credentials({
      id: "credentials",
      name: "Owner Sign In",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginCredentialsSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const fingerprint = request?.headers
          ? getClientFingerprint(request.headers)
          : "unknown";
        const limitKey = `${fingerprint}:${parsed.data.email}`;

        const [accountRate, ipRate] = await Promise.all([
          consumeRateLimit(
            "admin_login",
            limitKey,
            LOGIN_MAX_ATTEMPTS_PER_ACCOUNT,
            LOGIN_WINDOW_MS
          ),
          consumeRateLimit(
            "admin_login_ip",
            fingerprint,
            LOGIN_MAX_ATTEMPTS_PER_IP,
            LOGIN_WINDOW_MS
          ),
        ]);

        if (!accountRate.allowed || !ipRate.allowed) {
          throw new Error("TOO_MANY_ATTEMPTS");
        }

        try {
          const owner = await prisma.owner.findUnique({
            where: { email: parsed.data.email },
            select: {
              id: true,
              email: true,
              displayName: true,
              passwordHash: true,
              role: true,
            },
          });

          // Constant-time guard even when account is not found
          if (!owner || owner.role !== "OWNER") {
            await bcrypt.compare(parsed.data.password, DUMMY_PASSWORD_HASH);
            return null;
          }

          const isValid = await bcrypt.compare(
            parsed.data.password,
            owner.passwordHash
          );
          if (!isValid) {
            return null;
          }

          await Promise.all([
            resetRateLimit("admin_login", limitKey),
            resetRateLimit("admin_login_ip", fingerprint),
            prisma.owner
              .update({
                where: { id: owner.id },
                data: { lastLoginAt: new Date() },
              })
              .catch(() => undefined),
          ]);

          return {
            id: owner.id,
            email: owner.email,
            name: owner.displayName,
            role: "OWNER",
          };
        } catch (err) {
          console.error("[auth] Owner lookup failed:", err instanceof Error ? err.message : "unknown");
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = "OWNER";
        token.name = user.name;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.name = (token.name as string) || "Mitzuki";
        session.user.email = (token.email as string) || "";
        (session.user as { role?: string }).role =
          (token.role as string) || "OWNER";
      }
      return session;
    },
  },
});

export interface VerifiedOwnerSession {
  user: {
    id: string;
    name: string;
    email: string;
    role: "OWNER";
  };
}

/**
 * Verifies the Auth.js JWT AND confirms the owner record still exists with
 * role OWNER in PostgreSQL (fails closed on any error or revocation).
 */
export async function requireOwnerSession(): Promise<VerifiedOwnerSession | null> {
  try {
    const session = await auth();
    if (
      !session?.user?.id ||
      (session.user as { role?: string }).role !== "OWNER"
    ) {
      return null;
    }

    const owner = await prisma.owner.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        displayName: true,
        email: true,
        role: true,
      },
    });

    if (!owner || owner.role !== "OWNER") {
      return null;
    }

    return {
      user: {
        id: owner.id,
        name: owner.displayName || "Mitzuki",
        email: owner.email,
        role: "OWNER",
      },
    };
  } catch (err) {
    console.error("[auth] Session verification failed:", err instanceof Error ? err.message : "unknown");
    return null;
  }
}
