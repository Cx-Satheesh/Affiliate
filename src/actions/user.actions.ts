// ============================================================================
// User Server Actions
// ============================================================================

"use server";

import { revalidatePath } from "next/cache";
import { userRepository } from "@/repositories/user.repository";
import { settingsRepository } from "@/repositories/settings.repository";
import { createUserSchema } from "@/validators/auth.schema";
import { auth } from "@/lib/auth";
import bcryptjs from "bcryptjs";
import type { ActionResponse } from "@/types";

export async function createUser(formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Only Super Admins can create users" };
  }

  const rawData = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    role: formData.get("role") as string,
  };

  const validated = createUserSchema.safeParse(rawData);
  if (!validated.success) {
    return { success: false, error: "Validation failed", errors: validated.error.flatten().fieldErrors as Record<string, string[]> };
  }

  try {
    const existing = await userRepository.findByEmail(validated.data.email);
    if (existing) {
      return { success: false, error: "A user with this email already exists" };
    }

    const hashedPassword = await bcryptjs.hash(validated.data.password, 12);

    await userRepository.create({
      name: validated.data.name,
      email: validated.data.email,
      hashedPassword,
      role: validated.data.role as never,
    });

    await settingsRepository.createAuditLog({ action: "CREATE", entity: "User", entityId: validated.data.email, userId: session.user.id });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("Create user error:", error);
    return { success: false, error: "Failed to create user" };
  }
}

export async function updateUser(id: string, formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Only Super Admins can update users" };
  }

  try {
    const updateData: Record<string, unknown> = {};
    const name = formData.get("name") as string;
    const role = formData.get("role") as string;
    const isActive = formData.get("isActive");

    if (name) updateData.name = name;
    if (role) updateData.role = role;
    if (isActive !== null) updateData.isActive = isActive === "true";

    await userRepository.update(id, updateData);
    await settingsRepository.createAuditLog({ action: "UPDATE", entity: "User", entityId: id, userId: session.user.id });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("Update user error:", error);
    return { success: false, error: "Failed to update user" };
  }
}

export async function deleteUser(id: string): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || session.user.role !== "SUPER_ADMIN") {
    return { success: false, error: "Only Super Admins can delete users" };
  }

  if (session.user.id === id) {
    return { success: false, error: "You cannot delete your own account" };
  }

  try {
    await userRepository.delete(id);
    await settingsRepository.createAuditLog({ action: "DELETE", entity: "User", entityId: id, userId: session.user.id });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("Delete user error:", error);
    return { success: false, error: "Failed to delete user" };
  }
}
