import Link from "next/link";
import { categoryRepository } from "@/repositories/category.repository";
import { Laptop, Shirt, Home, Dumbbell, BookOpen, Heart, Gamepad2, Car, ChevronRight, Folder } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const iconMap: Record<string, any> = {
  Laptop,
  Shirt,
  Home,
  Dumbbell,
  BookOpen,
  Heart,
  Gamepad2,
  Car,
};

export default async function CategoriesPage() {
  const categories = await categoryRepository.findTopLevel();

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="space-y-4 mb-10 text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          All Shopping Categories
        </h1>
        <p className="text-sm md:text-base text-zinc-500 dark:text-zinc-400 max-w-2xl">
          Browse our extensive collection of categories and compare prices from Amazon, Flipkart, Myntra, Croma, and other top stores.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((category) => {
          const Icon = iconMap[category.icon || ""] || Folder;
          return (
            <Card key={category.id} className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <CardHeader className="bg-zinc-50/50 dark:bg-zinc-900/20 border-b border-zinc-150 dark:border-zinc-800/60 p-5 flex-row items-center gap-4 space-y-0">
                <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg font-bold text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    <Link href={`/categories/${category.slug}`}>{category.name}</Link>
                  </CardTitle>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate mt-0.5">{category.description}</p>
                </div>
              </CardHeader>
              <CardContent className="p-5">
                {category.children && category.children.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {category.children.map((sub) => (
                      <Link
                        key={sub.id}
                        href={`/categories/${sub.slug}`}
                        className="flex items-center justify-between p-2 rounded-lg bg-zinc-50/50 hover:bg-indigo-50/30 dark:bg-zinc-900/20 dark:hover:bg-indigo-950/20 text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-xs font-semibold"
                      >
                        <span className="truncate">{sub.name}</span>
                        <ChevronRight className="h-3 w-3 text-zinc-400 flex-shrink-0" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">No subcategories available</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
