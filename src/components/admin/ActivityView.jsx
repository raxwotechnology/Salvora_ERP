import { useMemo, useState } from "react";
import { Card, PageHeader } from "./ui";
export function ActivityView({ initial }) {
  const [filter, setFilter] = useState("all");
  const kinds = useMemo(() => ["all", ...Array.from(new Set(initial.map((a) => a.resourceType)))], [initial]);
  const rows = filter === "all" ? initial : initial.filter((a) => a.resourceType === filter);
  return (
    <>
      <PageHeader title="Activity log" subtitle="The latest 200 admin actions." />
      <Card
        action={
          <select
            aria-label="Filter by type"
            className="field !w-auto"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {kinds.map((k) => (
              <option key={k} value={k}>
                {k === "all" ? "All types" : k}
              </option>
            ))}
          </select>
        }
      >
        {rows.length === 0 ? (
          <p className="text-stone-500">No activity.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-4 font-medium">When</th>
                  <th className="py-2 pr-4 font-medium">Admin</th>
                  <th className="py-2 pr-4 font-medium">Action</th>
                  <th className="py-2 font-medium">Detail</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className="border-b border-stone-100 last:border-0">
                    <td className="whitespace-nowrap py-2.5 pr-4 text-stone-500">
                      {new Date(a.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4">{a.adminEmail}</td>
                    <td className="py-2.5 pr-4 font-medium">{a.action}</td>
                    <td className="py-2.5 text-stone-600">{a.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
