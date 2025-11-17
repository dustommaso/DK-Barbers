import { createClient } from "@/lib/supabase/server";
import { redirect } from 'next/navigation';
import { AppHeader } from "@/components/app-header";
import { getTables } from "@/lib/supabase/tables";
import { isSuperAdmin } from "@/lib/supabase/super-admin";
import { getCurrentTenant } from "@/lib/supabase/tenant";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const isSuper = await isSuperAdmin(user.email || '');

  // If super admin, grant access immediately
  if (isSuper) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <AppHeader />
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
      </div>
    );
  }

  // If not super admin, check if user has admin role in current tenant
  const tenant = await getCurrentTenant();
  const TABLES = await getTables();
  
  const { data: profile } = await supabase
    .from(TABLES.PROFILES)
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <AppHeader />
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
