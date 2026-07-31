import type { Metadata } from "next";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { AdminLoginForm } from "@/presentation/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const redirectTo = next && next.startsWith("/admin") ? next : "/admin";
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen items-center justify-center px-4 sm:px-6">
      <div className="w-full max-w-sm rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-2">
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <circle cx="14" cy="14" r="12" stroke="#14213D" strokeWidth="2" />
            <circle cx="14" cy="14" r="4" fill="#F2A900" />
          </svg>
          <span className="font-display text-lg font-extrabold text-ink">
            {settings.name} Admin
          </span>
        </div>
        <AdminLoginForm redirectTo={redirectTo} />
      </div>
    </div>
  );
}
