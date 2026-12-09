import { useEffect } from "react";
import { useRouter } from "next/router";
import { useApi } from "@/hooks/useApi";
import { AdminShell } from "@/components/admin/AdminShell";
import { Spinner } from "@/components/admin/ui";

// The gate for every admin page: asks the API who is signed in, otherwise sends you to the login page.
export default function AdminLayout({ children }) {
  const router = useRouter();
  const { data, error } = useApi("/api/auth/me");
  useEffect(() => {
    document.title = "Admin — Salvora Portfolio";
  }, []);

  useEffect(() => {
    if (data && !data.admin) router.replace("/admin/login");
  }, [data, router]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <div role="alert" className="w-full max-w-md rounded-lg border border-red-200 bg-white p-6 text-center shadow-sm">
          <h1 className="font-display text-lg font-bold text-stone-900">Unable to verify admin session</h1>
          <p className="mt-2 text-sm text-red-700">{error}</p>
          <button type="button" onClick={() => window.location.reload()} className="btn-admin mt-4">
            Try again
          </button>
        </div>
      </main>
    );
  }
  if (!data) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4" aria-busy="true">
        <Spinner />
      </main>
    );
  }
  if (!data.admin) return null;
  return (
    <AdminShell email={data.admin.email} name={data.admin.name}>
      {children}
    </AdminShell>
  );
}
