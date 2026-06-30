import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { readDb, writeDb } from "@/app/lib/db";
import { verifyPassword, getAuthSecret, checkRateLimit, validateEmail } from "@/app/lib/auth";
import type { AuthUser } from "@/app/types";

const handler = NextAuth({
  secret: getAuthSecret(),
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const email = credentials.email.toLowerCase().trim();
        if (!validateEmail(email)) {
          throw new Error("Invalid email format");
        }

        // Rate limiting by email
        const rateCheck = checkRateLimit(email);
        if (!rateCheck.allowed) {
          throw new Error(`Too many login attempts. Try again in ${rateCheck.retryAfter} seconds`);
        }

        const db = await readDb();
        const users: AuthUser[] = db.users || [];
        const user = users.find((u: AuthUser) => u.email.toLowerCase() === email);

        if (!user) {
          // Don't reveal whether email exists
          throw new Error("Invalid email or password");
        }

        const isValid = await verifyPassword(credentials.password, user.passwordHash);
        if (!isValid) {
          throw new Error("Invalid email or password");
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.phone = (user as any).phone;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).phone = token.phone;
      }
      return session;
    },
  },
});

export { handler as GET, handler as POST };
