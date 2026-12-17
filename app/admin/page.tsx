import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const instant = false;

const ADMIN_USER_ID = "6629943f-86c1-4fb1-9aed-8c7f14428eb0";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || user.id !== ADMIN_USER_ID) {
    redirect("/admin/login");
  }

  return <AdminDashboardClient />;
}