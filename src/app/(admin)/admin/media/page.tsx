import Link from "next/link";
import { mediaRepository } from "@/repositories/media.repository";
import { MediaLibrary } from "@/components/admin/media-library";
import { ChevronRight, Image } from "lucide-react";

export default async function AdminMediaPage() {
  const media = await mediaRepository.findMany({
    page: 1,
    limit: 48,
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold">
        <Link href="/admin" className="hover:text-indigo-650 transition-colors">Admin</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Media Library</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-150 dark:border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Image className="h-6 w-6 text-indigo-500" /> Media Library
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Upload, browse, and manage visual digital assets for products and category badges
          </p>
        </div>
      </div>

      {/* Media Library Main Component */}
      <MediaLibrary initialMedia={media} />
    </div>
  );
}
