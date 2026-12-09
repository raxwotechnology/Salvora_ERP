import { useApi } from "@/hooks/useApi";
import { ActivityView } from "@/components/admin/ActivityView";
import { Spinner } from "@/components/admin/ui";

export default function ActivityPage() {
  const { data, error } = useApi("/api/admin/activity-logs");
  if (error)
    return (
      <p role="alert" className="text-red-600">
        {error}
      </p>
    );
  if (!data) return <Spinner />;
  return <ActivityView initial={data.activity} />;
}
