import { redirect } from "next/navigation";
import { requireOwnerSession } from "@/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await requireOwnerSession();
  if (session) {
    redirect("/admin");
  }
  return <AdminLoginForm />;
}
