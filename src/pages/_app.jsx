import Head from "next/head";
import { useRouter } from "next/router";
import { Providers } from "@/components/Providers";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ToastProvider } from "@/components/admin/Toast";
import AdminLayout from "@/screens/admin/AdminLayout";
import "@fontsource-variable/outfit";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@/index.css";
import "@/components/mobixa/mobile-dashboard.css";
import "@/components/portfolio/device-frames.css";

export default function SalvoraApp({ Component, pageProps }) {
  const { pathname } = useRouter();
  const isAdmin = pathname.startsWith("/admin");
  const isLogin = pathname === "/admin/login";
  const page = <Component {...pageProps} />;
  return (
    <Providers>
      <Head>
        <title>{isAdmin ? "Admin — Salvora Portfolio" : "Salvora — Salon Management System"}</title>
        <meta name="description" content="Salvora brings salon appointments, beauticians, customers, payments and branch operations into one system." />
        <meta name="theme-color" content="#166534" />
        <link rel="icon" type="image/png" href="/salvora-mark.png" />
        {isAdmin && <meta name="robots" content="noindex, nofollow" />}
      </Head>
      {isAdmin ? (
        <div className="admin-root min-h-screen bg-slate-50 text-slate-900">
          <ToastProvider>
            {isLogin ? page : <AdminLayout>{page}</AdminLayout>}
          </ToastProvider>
        </div>
      ) : page}
      {(isAdmin || pathname === "/case-study") && <ThemeToggle />}
    </Providers>
  );
}
