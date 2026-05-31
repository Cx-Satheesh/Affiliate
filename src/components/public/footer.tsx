"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Send, Heart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    toast.success("Subscribed successfully! Thank you for joining.");
    setEmail("");
  };

  return (
    <footer className="bg-[#03131d] border-t border-cyan-900/40">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold bg-gradient-to-r from-cyan-300 via-teal-300 to-amber-200 bg-clip-text text-transparent tracking-tight">
                {siteConfig.name}
              </span>
            </Link>
            <p className="text-sm text-zinc-400 leading-relaxed">
              {siteConfig.description}
            </p>
            <div className="flex items-center gap-3 mt-2">
              {siteConfig.links.twitter && (
                <a
                  href={siteConfig.links.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-zinc-400 hover:text-cyan-300 transition-colors"
                >
                  Twitter
                </a>
              )}
              {siteConfig.links.github && (
                <a
                  href={siteConfig.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-zinc-400 hover:text-cyan-300 transition-colors"
                >
                  GitHub
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-zinc-400 hover:text-cyan-300 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-zinc-400 hover:text-cyan-300 transition-colors">
                  All Categories
                </Link>
              </li>
              <li>
                <Link href="/compare" className="text-zinc-400 hover:text-cyan-300 transition-colors">
                  Compare Products
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-zinc-400 hover:text-cyan-300 transition-colors">
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider mb-4">
              Legal
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/privacy-policy" className="text-zinc-400 hover:text-cyan-300 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-zinc-400 hover:text-cyan-300 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="text-zinc-400 hover:text-cyan-300 transition-colors">
                  Affiliate Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Form */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider">
              Subscribe to Newsletter
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Get the latest deals, price drops, and product buying guides directly in your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 h-9 px-3 rounded-lg border border-cyan-900/40 bg-cyan-950/20 text-zinc-100 text-xs placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-all"
              />
              <Button type="submit" size="sm" className="h-9 px-3 bg-cyan-500 hover:bg-cyan-400 text-[#03202c] rounded-lg">
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </div>
        </div>

        {/* Affiliate Disclosure Notice */}
        <div className="mt-12 pt-8 border-t border-cyan-900/40">
          <p className="text-xs text-zinc-500 leading-relaxed text-justify md:text-left">
            <strong>Affiliate Disclosure:</strong> {siteConfig.name} is an independent price comparison and product review website. We participate in affiliate advertising programs, including Amazon Associates, Flipkart Affiliate, and others. This means we may earn a referral commission when you purchase products through the links provided on our site. This commission is paid by the retailer and comes at no additional cost to you. We strive to provide accurate, unbiased information to help you find the best deals.
          </p>
        </div>

        {/* Footer Bottom */}
        <div className="mt-8 pt-4 border-t border-cyan-950/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-400">
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p className="text-xs text-zinc-400 flex items-center gap-1">
            Made with <Heart className="h-3 w-3 text-red-500 fill-red-500 animate-pulse" /> in India
          </p>
        </div>
      </div>
    </footer>
  );
}
