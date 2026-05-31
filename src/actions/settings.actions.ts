"use server";

import { revalidatePath } from "next/cache";
import { settingsRepository } from "@/repositories/settings.repository";
import { auth } from "@/lib/auth";
import type { ActionResponse } from "@/types";

export async function updateSettingsAction(
  settings: Record<string, any>,
  group = "general"
): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const promises = Object.entries(settings).map(([key, value]) =>
      settingsRepository.set(key, value, group)
    );
    await Promise.all(promises);

    await settingsRepository.createAuditLog({
      action: "UPDATE_SETTINGS",
      entity: "Settings",
      entityId: group,
      changes: settings,
      userId: session.user.id,
    });

    revalidatePath("/admin/settings");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Save settings error:", error);
    return { success: false, error: "Failed to update platform settings" };
  }
}
