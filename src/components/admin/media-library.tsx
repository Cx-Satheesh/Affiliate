"use client";

import { useState } from "react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { deleteMedia } from "@/actions/media.actions";
import { Copy, Trash2, Calendar, FileType, HardDrive } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { formatDistanceToNow } from "date-fns";

interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  folder: string | null;
  createdAt: Date;
}

interface MediaLibraryProps {
  initialMedia: {
    data: MediaItem[];
    meta: {
      total: number;
      page: number;
      totalPages: number;
      hasMore: boolean;
    };
  };
}

export function MediaLibrary({ initialMedia }: MediaLibraryProps) {
  const [mediaList, setMediaList] = useState<MediaItem[]>(initialMedia.data);
  const [meta, setMeta] = useState(initialMedia.meta);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleUploadSuccess = (newMedia: any) => {
    // Add new media to top of list
    const newItem: MediaItem = {
      id: newMedia.id,
      filename: newMedia.filename,
      originalName: newMedia.originalName,
      mimeType: "image/png", // default/fallback
      size: 0,
      url: newMedia.url,
      folder: "general",
      createdAt: new Date(),
    };
    setMediaList((prev) => [newItem, ...prev]);
    setMeta((prev) => ({ ...prev, total: prev.total + 1 }));
  };

  const handleCopyUrl = (url: string) => {
    const fullUrl = `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    toast.success("Image URL copied to clipboard!");
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    try {
      const res = await deleteMedia(id);
      if (res.success) {
        setMediaList((prev) => prev.filter((item) => item.id !== id));
        setMeta((prev) => ({ ...prev, total: prev.total - 1 }));
        toast.success("Media deleted successfully!");
      } else {
        toast.error(res.error || "Failed to delete media");
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
      setDeletingId(null);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Upload area */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4 border-b border-zinc-100 dark:border-zinc-850 pb-2">
          Upload New Assets
        </h3>
        <ImageUploader folder="general" onUploadSuccess={handleUploadSuccess} />
      </div>

      {/* Media Grid */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
            Asset Library ({meta.total} files)
          </h3>
        </div>

        {mediaList.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {mediaList.map((item) => (
              <div
                key={item.id}
                className="group relative border border-zinc-200 dark:border-zinc-850 rounded-xl overflow-hidden shadow-sm bg-zinc-50 dark:bg-zinc-900 flex flex-col justify-between"
              >
                {/* Image Preview Container */}
                <div className="aspect-square w-full flex items-center justify-center bg-white p-2 relative">
                  <img
                    src={item.url}
                    alt={item.originalName}
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Action overlays on hover */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 backdrop-blur-[1px]">
                    <Button
                      onClick={() => handleCopyUrl(item.url)}
                      variant="secondary"
                      size="icon"
                      className="h-8 w-8 rounded-lg"
                      title="Copy URL"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button
                            variant="destructive"
                            size="icon"
                            className="h-8 w-8 rounded-lg"
                            onClick={() => setDeletingId(item.id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        }
                      />
                      <AlertDialogContent className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete this file from local disk and database.
                            Any content linking to this media URL will display a broken link.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel onClick={() => setDeletingId(null)}>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            disabled={loading}
                            onClick={() => deletingId && handleDelete(deletingId)}
                            className="bg-red-600 hover:bg-red-700 text-white rounded-lg"
                          >
                            Delete File
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>

                {/* Details Footer */}
                <div className="p-3 border-t border-zinc-150 dark:border-zinc-800 bg-white dark:bg-zinc-950 space-y-1">
                  <p
                    className="text-[10px] font-bold text-zinc-700 dark:text-zinc-300 truncate"
                    title={item.originalName}
                  >
                    {item.originalName}
                  </p>
                  <div className="flex flex-col gap-0.5 text-[8px] text-zinc-400 font-medium">
                    <span className="flex items-center gap-0.5">
                      <HardDrive className="h-2.5 w-2.5 text-zinc-400" /> {formatSize(item.size)}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Calendar className="h-2.5 w-2.5 text-zinc-400" />{" "}
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/50 dark:bg-zinc-900/50">
            <p className="text-xs text-zinc-450 italic">No media assets found. Upload images to populate the media library.</p>
          </div>
        )}
      </div>
    </div>
  );
}
