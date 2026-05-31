// ============================================================================
// Navigation Configuration
// ============================================================================

import {
  LayoutDashboard,
  Package,
  FolderTree,
  Tags,
  Globe,
  Upload,
  Image,
  FileText,
  Users,
  Settings,
  BarChart3,
  Shield,
  type LucideIcon,
} from "lucide-react";

// --------------------------------
// Public Website Navigation
// --------------------------------

export interface NavItem {
  title: string;
  href: string;
  description?: string;
  children?: NavItem[];
}

export const publicNavigation: NavItem[] = [
  { title: "Home", href: "/" },
  {
    title: "Categories",
    href: "/categories",
    children: [
      { title: "Electronics", href: "/categories/electronics" },
      { title: "Fashion", href: "/categories/fashion" },
      { title: "Home & Kitchen", href: "/categories/home-kitchen" },
      { title: "Sports & Fitness", href: "/categories/sports-fitness" },
      { title: "Books", href: "/categories/books" },
      { title: "Beauty & Health", href: "/categories/beauty-health" },
    ],
  },
  { title: "Deals", href: "/products?sort=discount" },
  { title: "Compare", href: "/compare" },
  { title: "Blog", href: "/blog" },
];

// --------------------------------
// Admin Sidebar Navigation
// --------------------------------

export interface AdminNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  children?: Omit<AdminNavItem, "icon" | "children">[];
}

export const adminNavigation: AdminNavItem[] = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Products",
    href: "/admin/products",
    icon: Package,
    children: [
      { title: "All Products", href: "/admin/products" },
      { title: "Add Product", href: "/admin/products/new" },
    ],
  },
  {
    title: "Categories",
    href: "/admin/categories",
    icon: FolderTree,
    children: [
      { title: "All Categories", href: "/admin/categories" },
      { title: "Add Category", href: "/admin/categories/new" },
    ],
  },
  {
    title: "Brands",
    href: "/admin/brands",
    icon: Tags,
  },
  {
    title: "Affiliate Sources",
    href: "/admin/affiliate-sources",
    icon: Globe,
  },
  {
    title: "Bulk Import",
    href: "/admin/import",
    icon: Upload,
  },
  {
    title: "Media Library",
    href: "/admin/media",
    icon: Image,
  },
  {
    title: "Blog",
    href: "/admin/blog",
    icon: FileText,
    children: [
      { title: "All Posts", href: "/admin/blog" },
      { title: "New Post", href: "/admin/blog/new" },
    ],
  },
  {
    title: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    title: "Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    title: "SEO",
    href: "/admin/seo",
    icon: Shield,
  },
  {
    title: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];
