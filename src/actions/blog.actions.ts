// ============================================================================
// Blog Server Actions
// ============================================================================

"use server";

import { revalidatePath } from "next/cache";
import { blogRepository } from "@/repositories/blog.repository";
import { settingsRepository } from "@/repositories/settings.repository";
import { createBlogPostSchema } from "@/validators/blog.schema";
import { auth } from "@/lib/auth";
import type { ActionResponse } from "@/types";
import slugify from "slugify";

export async function createBlogPost(formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  const rawData = {
    title: formData.get("title") as string,
    slug: (formData.get("slug") as string) || undefined,
    excerpt: formData.get("excerpt") as string,
    content: formData.get("content") as string,
    coverImage: formData.get("coverImage") as string,
    status: (formData.get("status") as string) || "DRAFT",
    blogCategoryId: (formData.get("blogCategoryId") as string) || null,
    categoryId: (formData.get("categoryId") as string) || null,
    metaTitle: formData.get("metaTitle") as string,
    metaDescription: formData.get("metaDescription") as string,
    keywords: formData.get("keywords") ? (formData.get("keywords") as string).split(",").map((k) => k.trim()) : [],
  };

  if (!rawData.slug) rawData.slug = slugify(rawData.title, { lower: true, strict: true });

  const validated = createBlogPostSchema.safeParse(rawData);
  if (!validated.success) {
    return { success: false, error: "Validation failed", errors: validated.error.flatten().fieldErrors as Record<string, string[]> };
  }

  try {
    const post = await blogRepository.create({
      title: validated.data.title,
      slug: validated.data.slug || slugify(validated.data.title, { lower: true, strict: true }),
      excerpt: validated.data.excerpt,
      content: validated.data.content,
      coverImage: validated.data.coverImage,
      status: validated.data.status as never,
      publishedAt: validated.data.status === "PUBLISHED" ? new Date() : undefined,
      authorId: session.user.id,
      metaTitle: validated.data.metaTitle,
      metaDescription: validated.data.metaDescription,
      keywords: validated.data.keywords || [],
      ...(validated.data.blogCategoryId ? { blogCategory: { connect: { id: validated.data.blogCategoryId } } } : {}),
      ...(validated.data.categoryId ? { category: { connect: { id: validated.data.categoryId } } } : {}),
    });

    await settingsRepository.createAuditLog({ action: "CREATE", entity: "BlogPost", entityId: post.id, userId: session.user.id });
    revalidatePath("/admin/blog");
    revalidatePath("/blog");
    return { success: true };
  } catch (error) {
    console.error("Create blog post error:", error);
    return { success: false, error: "Failed to create blog post" };
  }
}

export async function updateBlogPost(id: string, formData: FormData): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const status = formData.get("status") as string;
    const existing = await blogRepository.findById(id);

    await blogRepository.update(id, {
      title: formData.get("title") as string,
      slug: formData.get("slug") as string,
      excerpt: formData.get("excerpt") as string,
      content: formData.get("content") as string,
      coverImage: formData.get("coverImage") as string,
      status: status as never,
      publishedAt: status === "PUBLISHED" && existing?.status !== "PUBLISHED" ? new Date() : undefined,
      metaTitle: formData.get("metaTitle") as string,
      metaDescription: formData.get("metaDescription") as string,
      keywords: formData.get("keywords") ? (formData.get("keywords") as string).split(",").map((k) => k.trim()) : [],
    });

    await settingsRepository.createAuditLog({ action: "UPDATE", entity: "BlogPost", entityId: id, userId: session.user.id });
    revalidatePath("/admin/blog");
    revalidatePath("/blog");
    return { success: true };
  } catch (error) {
    console.error("Update blog post error:", error);
    return { success: false, error: "Failed to update blog post" };
  }
}

export async function deleteBlogPost(id: string): Promise<ActionResponse> {
  const session = await auth();
  if (!session?.user || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await blogRepository.delete(id);
    await settingsRepository.createAuditLog({ action: "DELETE", entity: "BlogPost", entityId: id, userId: session.user.id });
    revalidatePath("/admin/blog");
    revalidatePath("/blog");
    return { success: true };
  } catch (error) {
    console.error("Delete blog post error:", error);
    return { success: false, error: "Failed to delete blog post" };
  }
}
