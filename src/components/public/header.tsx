"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight, GitCompare, LayoutDashboard, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { SearchBar } from "@/components/public/search-bar";
import { useComparison } from "@/hooks/use-comparison";
import { publicNavigation } from "@/config/navigation";
import { useSession } from "next-auth/react";

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { count } = useComparison();
  const { data: session } = useSession();

  // Close mobile menu on page change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-cyan-900/40 bg-[#041721]/85 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xl font-bold bg-gradient-to-r from-cyan-300 via-teal-300 to-amber-200 bg-clip-text text-transparent tracking-tight">
            AffiliatePro
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6">
          {publicNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors hover:text-cyan-300 ${
                pathname === item.href
                  ? "text-cyan-300"
                  : "text-zinc-300"
              }`}
            >
              {item.title}
            </Link>
          ))}
        </nav>

        {/* Global Search Bar */}
        <div className="hidden md:flex flex-1 max-w-sm lg:max-w-md justify-center">
          <SearchBar />
        </div>

        {/* Action Items */}
        <div className="flex items-center gap-2">
          {/* Comparison Link */}
          <Link href="/compare" className="relative p-2 rounded-full hover:bg-cyan-950/40 transition-colors">
            <GitCompare className="h-5 w-5 text-zinc-200" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-cyan-500 text-[#03202c] text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold ring-2 ring-[#041721]">
                {count}
              </span>
            )}
          </Link>

          <ThemeToggle />

          {/* Admin Dashboard / Login */}
          {session?.user ? (
            <Link href="/admin">
              <Button size="sm" variant="outline" className="hidden sm:flex items-center gap-1.5 rounded-full border-cyan-700/50 text-zinc-100 hover:bg-cyan-950/40">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
            </Link>
          ) : (
            <Link href="/admin/login">
              <Button size="sm" variant="ghost" className="hidden sm:flex items-center gap-1.5 rounded-full text-zinc-100 hover:bg-cyan-950/40 hover:text-cyan-300">
                <LogIn className="h-4 w-4" />
                Login
              </Button>
            </Link>
          )}

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Search Bar (Only shown on mobile header block below header if menu is open, or embedded) */}
      <div className="md:hidden border-t border-cyan-900/40 px-4 py-2 bg-[#041721] flex justify-center">
        <SearchBar />
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[112px] bg-[#041721] z-30 flex flex-col p-6 animate-in fade-in-50 duration-200">
          <nav className="flex flex-col gap-4">
            {publicNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-lg font-semibold py-2 border-b border-cyan-900/40 transition-colors ${
                  pathname === item.href
                    ? "text-cyan-300"
                    : "text-zinc-200"
                }`}
              >
                {item.title}
              </Link>
            ))}
            {session?.user ? (
              <Link href="/admin" className="mt-4">
                <Button className="w-full bg-cyan-500 hover:bg-cyan-400 text-[#03202c] rounded-full font-semibold">
                  Admin Dashboard
                </Button>
              </Link>
            ) : (
              <Link href="/admin/login" className="mt-4">
                <Button variant="outline" className="w-full rounded-full border-cyan-700/50 text-zinc-100 hover:bg-cyan-950/40">
                  Admin Login
                </Button>
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
