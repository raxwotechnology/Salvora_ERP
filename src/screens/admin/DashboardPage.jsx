import { useApi } from "@/hooks/useApi";
import { Dashboard } from "@/components/admin/Dashboard";
import { Spinner } from "@/components/admin/ui";

export default function DashboardPage() {
  const home = useApi("/api/admin/portfolio");
  const log = useApi("/api/admin/dashboard");
  const error = home.error || log.error;
  if (error)
    return (
      <p role="alert" className="text-red-600">
        {error}
      </p>
    );
  if (!home.data || !log.data) return <Spinner />;
  return <Dashboard items={home.data.items} content={home.data.content ?? {}} activity={log.data.activity} />;
}
