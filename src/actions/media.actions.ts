"use server";

import { revalidatePath } from "next/cache";
import { mediaRepository } from "@/repositories/media.repository";
import { settingsRepository } from "@/repositories/settings.repository";
import { auth } from "@/lib/auth";
import type { ActionResponse } from "@/types";
import { unlink } from "fs/promises";
import { join } from "path";

export async function deleteMedia(id: string): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const media = await mediaRepository.findById(id);
    if (!media) {
      return { success: false, error: "Media file not found" };
    }

    // Delete file from disk
    try {
      const filepath = join(process.cwd(), "public", media.url);
      await unlink(filepath);
    } catch (err) {
      console.warn("Could not delete physical media file:", err);
      // Proceed with DB deletion anyway to avoid broken entries
    }

    // Delete database record
    await mediaRepository.delete(id);

    await settingsRepository.createAuditLog({
      action: "DELETE",
      entity: "Media",
      entityId: id,
      userId: session.user.id,
    });

    revalidatePath("/admin/media");
    return { success: true };
  } catch (error) {
    console.error("Delete media error:", error);
    return { success: false, error: "Failed to delete media file" };
  }
}
