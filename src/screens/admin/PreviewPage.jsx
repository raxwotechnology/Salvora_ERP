import Link from "next/link";
import Portfolio from "@/components/mobixa/Portfolio";
import { useApi } from "@/hooks/useApi";

export default function PreviewPage() {
  const { data } = useApi("/api/admin/portfolio");
  const draftCount = (data?.items ?? []).filter((item) => item.status === "draft" || item.hasPendingReplacement).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <div>
          <p className="font-bold">Admin Preview Mode (Drafts + Published)</p>
          <p className="text-xs text-amber-900">
            {draftCount > 0
              ? `Showing ${draftCount} draft ${draftCount === 1 ? "item" : "items"} with DRAFT labels alongside published content. Drafts stay hidden from public visitors until you publish them.`
              : "All current items are published. Any new drafts you save will appear here labeled DRAFT before publishing."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/media" className="btn-admin !min-h-[38px] !px-3.5 text-xs">
            Manage &amp; Publish Media
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn-admin-ghost !min-h-[38px] !px-3.5 text-xs">
            Open Public Site ↗
          </a>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-stone-300 bg-white shadow-sm">
        <Portfolio preview />
      </div>
    </div>
  );
}
