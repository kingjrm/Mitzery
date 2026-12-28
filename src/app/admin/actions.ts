"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";

const COOKIE_NAMES = [
  "__Secure-mitzuki.session-token",
  "mitzuki.session-token",
  "__Secure-authjs.session-token",
  "authjs.session-token",
  "__Host-authjs.csrf-token",
  "authjs.csrf-token",
  "__Secure-authjs.callback-url",
  "authjs.callback-url",
];

export async function adminSignOutAction() {
  try {
    const cookieStore = await cookies();
    for (const name of COOKIE_NAMES) {
      if (cookieStore.has(name)) {
        cookieStore.delete(name);
      }
    }
  } catch {
    // Continue to Auth.js signOut and redirect cleanly
  }

  try {
    await signOut({ redirect: false });
  } catch {
    // Session cookies are already cleared above; proceed cleanly to login.
  }

  redirect("/admin/login");
}
