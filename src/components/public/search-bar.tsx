"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, ArrowRight } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import Link from "next/link";
import Image from "next/image";

interface SearchResult {
  id: string;
  type: "product" | "category" | "blog";
  title: string;
  slug: string;
  image?: string;
  description?: string;
  price?: number;
}

export function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Click outside handler
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    async function fetchResults() {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`);
        const data = await res.json();
        setResults(data.results || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchResults();
  }, [debouncedQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
    }
  };

  const handleResultClick = () => {
    setIsOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-lg">
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search products, brands, categories..."
          className="w-full h-10 pl-10 pr-12 rounded-full border border-cyan-900/50 bg-cyan-950/20 text-sm text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all"
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
          <Search className="h-4 w-4" />
        </div>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {loading && <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />}
          {query.trim().length >= 2 && (
            <button
              type="submit"
              className="p-1 rounded-full text-cyan-300 hover:bg-cyan-950/50 transition-colors"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      {isOpen && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#051c27] border border-cyan-900/40 rounded-xl shadow-xl z-50 max-h-[400px] overflow-y-auto overflow-x-hidden p-2">
          {loading && results.length === 0 && (
            <div className="p-4 text-center text-sm text-zinc-500 flex justify-center items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-cyan-300" /> Searching...
            </div>
          )}
          {!loading && results.length === 0 && (
            <div className="p-4 text-center text-sm text-zinc-500">
              No results found for &ldquo;{query}&rdquo;
            </div>
          )}
          {results.length > 0 && (
            <div className="flex flex-col gap-3 py-1">
              {/* Products Group */}
              {results.some((r) => r.type === "product") && (
                <div>
                  <div className="px-3 py-1 text-xs font-bold text-zinc-400 tracking-wider uppercase">Products</div>
                  <div className="mt-1 flex flex-col">
                    {results
                      .filter((r) => r.type === "product")
                      .map((item) => (
                        <Link
                          key={item.id}
                          href={`/products/${item.slug}`}
                          onClick={handleResultClick}
                          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-cyan-950/40 transition-colors text-sm"
                        >
                          <div className="relative h-10 w-10 flex-shrink-0 rounded-md overflow-hidden bg-zinc-100 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
                            {item.image ? (
                              <Image src={item.image} alt={item.title} fill className="object-contain" />
                            ) : (
                              <Search className="h-4 w-4 text-zinc-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-zinc-100 truncate">{item.title}</div>
                            {item.description && (
                              <div className="text-xs text-zinc-500 truncate">{item.description}</div>
                            )}
                          </div>
                          {item.price !== undefined && (
                            <div className="text-sm font-semibold text-zinc-100">
                              ₹{item.price.toLocaleString("en-IN")}
                            </div>
                          )}
                        </Link>
                      ))}
                  </div>
                </div>
              )}

              {/* Categories Group */}
              {results.some((r) => r.type === "category") && (
                <div>
                  <div className="px-3 py-1 text-xs font-bold text-zinc-400 tracking-wider uppercase">Categories</div>
                  <div className="mt-1 flex flex-col">
                    {results
                      .filter((r) => r.type === "category")
                      .map((item) => (
                        <Link
                          key={item.id}
                          href={`/categories/${item.slug}`}
                          onClick={handleResultClick}
                          className="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-cyan-950/40 transition-colors text-sm"
                        >
                          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-cyan-950/50 text-cyan-300 text-xs font-semibold">
                            C
                          </div>
                          <div className="font-medium text-zinc-100">{item.title}</div>
                        </Link>
                      ))}
                  </div>
                </div>
              )}

              {/* Blog Posts Group */}
              {results.some((r) => r.type === "blog") && (
                <div>
                  <div className="px-3 py-1 text-xs font-bold text-zinc-400 tracking-wider uppercase">Blog Posts</div>
                  <div className="mt-1 flex flex-col">
                    {results
                      .filter((r) => r.type === "blog")
                      .map((item) => (
                        <Link
                          key={item.id}
                          href={`/blog/${item.slug}`}
                          onClick={handleResultClick}
                          className="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-cyan-950/40 transition-colors text-sm"
                        >
                          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                            B
                          </div>
                          <div className="font-medium text-zinc-100 truncate">{item.title}</div>
                        </Link>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
