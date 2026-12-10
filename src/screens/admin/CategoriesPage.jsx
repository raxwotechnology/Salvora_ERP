import { useApi } from "@/hooks/useApi";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { Spinner } from "@/components/admin/ui";

export default function CategoriesPage() {
  const { data, error } = useApi("/api/admin/categories");
  if (error)
    return (
      <p role="alert" className="text-red-600">
        {error}
      </p>
    );
  if (!data) return <Spinner />;
  return <CategoriesManager initial={data.categories} />;
}
