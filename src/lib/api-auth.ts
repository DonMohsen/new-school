import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export type Role = "ADMIN" | "TEACHER" | "STUDENT" | "PARENT";

export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.role) {
    return null;
  }
  return session;
}

export function hasRole(role: Role, allowed: Role[]) {
  return allowed.includes(role);
}
