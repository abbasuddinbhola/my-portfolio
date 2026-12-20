
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";

import { verifyAdmin } from "@/lib/supabase/admin";
import DashboardShell from "@/components/admin/dashboard-shell";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function AdminPage({ params }: Props) {
  const { locale } = await params;

  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#080B18] text-white">
          <p className="text-gray-400">
            Loading Admin Dashboard...
          </p>
        </main>
      }
    >
      <AdminContent locale={locale} />
    </Suspense>
  );
}

async function AdminContent({ locale }: { locale: string }) {
  await io();

  const { authorized, user } = await verifyAdmin();

  if (!authorized) {
    redirect(`/${locale}/admin/login`);
  }

  return <DashboardShell email={user?.email ?? ""} />;
}
