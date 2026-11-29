"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/session";
import { checkRateLimit, rateLimitKey } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request-ip";

const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
});

export type LoginState =
  | { status: "idle" }
  | { status: "error"; message: string };

const GENERIC_ERROR = "Invalid email or password.";
// Compared against when no admin has the email, so an unknown email costs the
// same bcrypt work (cost 12, like real hashes) as a wrong password. Otherwise
// the reply time tells an attacker which emails are admin accounts.
const DUMMY_HASH = "$2b$12$6YrqyzKzjuEAb.hYZZAbJess5g089nqKT5o7GizBGSPAea91mGtTm";

export async function loginAdmin(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", message: GENERIC_ERROR };
  }

  const { email, password } = parsed.data;
  const ip = await getClientIp();

  const rateLimit = await checkRateLimit(rateLimitKey("admin-login", `${ip}:${email}`), {
    limit: 5,
    windowSeconds: 15 * 60,
  });
  if (!rateLimit.allowed) {
    return {
      status: "error",
      message: "Too many login attempts. Please try again in a few minutes.",
    };
  }

  const admin = await db.adminUser.findUnique({ where: { email } });
  const passwordValid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !passwordValid) {
    return { status: "error", message: GENERIC_ERROR };
  }

  await createSession({ adminId: admin.id, email: admin.email, role: admin.role });
  await db.adminUser.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });

  redirect("/admin");
}

export async function logoutAdmin() {
  await deleteSession();
  redirect("/admin/login");
}
