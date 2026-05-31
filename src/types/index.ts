// ============================================================================
// Application Types
// ============================================================================
// Re-exports Prisma types and defines custom application types.
// ============================================================================

export type {
  User,
  Category,
  Brand,
  Product,
  ProductImage,
  ProductSpecification,
  AffiliateSource,
  AffiliateLink,
  Click,
  Analytics,
  ProductComparison,
  BlogPost,
  BlogCategory,
  Media,
  Settings,
  AuditLog,
  UserRole,
  ProductStatus,
  BlogStatus,
} from "@prisma/client";

// --------------------------------
// Composite Types (with relations)
// --------------------------------

import type {
  Product,
  Category,
  Brand,
  ProductImage,
  ProductSpecification,
  AffiliateLink,
  AffiliateSource,
  BlogPost,
} from "@prisma/client";

export type ProductWithRelations = Product & {
  category: Category;
  brand: Brand | null;
  images: ProductImage[];
  specifications: ProductSpecification[];
  affiliateLinks: (AffiliateLink & {
    source: AffiliateSource;
  })[];
};

export type CategoryWithChildren = Category & {
  children: Category[];
  parent: Category | null;
  _count?: {
    products: number;
    children: number;
  };
};

export type BlogPostWithRelations = BlogPost & {
  blogCategory: { name: string; slug: string } | null;
  category: { name: string; slug: string } | null;
};

// --------------------------------
// API Response Types
// --------------------------------

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface ActionResponse<T = void> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}

// --------------------------------
// Search Types
// --------------------------------

export interface SearchResult {
  id: string;
  type: "product" | "category" | "blog";
  title: string;
  slug: string;
  image?: string;
  description?: string;
  price?: number;
}

// --------------------------------
// Dashboard Types
// --------------------------------

export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  totalClicks: number;
  totalClicksToday: number;
  revenueEstimate: number;
  popularProducts: {
    id: string;
    name: string;
    slug: string;
    clicks: number;
  }[];
  clicksByDay: {
    date: string;
    clicks: number;
  }[];
  clicksBySource: {
    source: string;
    clicks: number;
  }[];
}

// --------------------------------
// Import Types
// --------------------------------

export interface ImportResult {
  total: number;
  created: number;
  updated: number;
  skipped: number;
  errors: {
    row: number;
    field: string;
    message: string;
  }[];
}
