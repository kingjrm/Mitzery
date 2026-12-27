"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";

const COOKIE_NAMES = [
  "__Secure-mitzuki.session-token",
  "mitzuki.session-token",
  "__Secure-authjs.session-token",
  "authjs.session-token",
];

export async function adminSignOutAction() {
  const cookieStore = await cookies();
  for (const name of COOKIE_NAMES) {
    if (cookieStore.has(name)) {
      cookieStore.delete(name);
    }
  }

  try {
    await signOut({ redirect: false });
  } catch {
    // Session cookies are already cleared above; proceed cleanly to login.
  }

  redirect("/admin/login");
}
