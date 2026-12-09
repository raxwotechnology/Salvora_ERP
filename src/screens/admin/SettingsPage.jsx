import { useApi } from "@/hooks/useApi";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { Spinner } from "@/components/admin/ui";

export default function SettingsPage() {
  const { data, error } = useApi("/api/admin/settings");
  if (error)
    return (
      <p role="alert" className="text-red-600">
        {error}
      </p>
    );
  if (!data) return <Spinner />;
  return <SettingsForm initial={data.settings} />;
}
