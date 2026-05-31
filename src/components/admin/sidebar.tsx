"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ShieldAlert } from "lucide-react";
import { adminNavigation } from "@/config/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const toggleSubMenu = (title: string) => {
    setOpenMenus((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <aside className="w-64 bg-zinc-950 text-zinc-100 flex flex-col h-screen fixed left-0 top-0 z-30 border-r border-zinc-800">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-zinc-800">
        <Link href="/admin" className="flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-indigo-500" />
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
            AdminPortal
          </span>
        </Link>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 scrollbar-thin scrollbar-thumb-zinc-800">
        {adminNavigation.map((item) => {
          const Icon = item.icon;
          const hasChildren = item.children && item.children.length > 0;
          const isMenuOpen = !!openMenus[item.title];
          const isActive = pathname === item.href || (item.children?.some(c => pathname === c.href));

          return (
            <div key={item.title} className="space-y-1">
              {hasChildren ? (
                <button
                  onClick={() => toggleSubMenu(item.title)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900",
                    isActive && "text-zinc-50 bg-zinc-900/60"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      isMenuOpen && "transform rotate-180"
                    )}
                  />
                </button>
              ) : (
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900",
                    pathname === item.href && "text-indigo-400 bg-indigo-950/30 border-l-2 border-indigo-500 rounded-l-none pl-2.5"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              )}

              {/* Sub Navigation */}
              {hasChildren && isMenuOpen && (
                <div className="pl-9 space-y-1 py-1">
                  {item.children?.map((subItem) => (
                    <Link
                      key={subItem.href}
                      href={subItem.href}
                      className={cn(
                        "block px-3 py-1.5 text-xs rounded-md transition-colors text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900",
                        pathname === subItem.href && "text-indigo-400 bg-indigo-950/20 font-medium"
                      )}
                    >
                      {subItem.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer / Public Link */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-950">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 w-full py-2 text-xs font-semibold rounded-lg bg-zinc-900 text-zinc-300 hover:bg-zinc-800 transition-colors"
        >
          View Public Site
        </Link>
      </div>
    </aside>
  );
}
