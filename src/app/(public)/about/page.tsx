import Link from "next/link";
import { ChevronRight, Award, Compass, Eye, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">About Us</span>
      </nav>

      {/* Header */}
      <div className="space-y-4 text-center md:text-left">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
          About AffiliatePro
        </h1>
        <p className="text-sm md:text-base text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
          AffiliatePro is India&apos;s leading price comparison and shopping research engine, designed to help consumers find the best deals across multiple online retail stores.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-3">
          <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center rounded-xl">
            <Compass className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-150">Our Mission</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed text-justify">
            Our mission is to bring transparency and convenience to online shopping. We gather, categorize, and update product pricing from various major stores so that you can make informed decisions in seconds.
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-3">
          <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center rounded-xl">
            <Eye className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-150">Our Vision</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed text-justify">
            We envision a seamless shopping experience where users don&apos;t have to manually visit multiple websites to check prices. By aggregating data through secure channels, we aspire to build the ultimate digital shopping assistant.
          </p>
        </div>
      </div>

      {/* Core Values */}
      <div className="space-y-6 pt-4">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Our Core Principles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex gap-4">
            <div className="h-8 w-8 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
              <Award className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-150">100% Unbiased Lists</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                We rank products and highlight the lowest prices automatically. We do not accept sponsorships to artificially inflate prices or rank specific retailers higher than others.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="h-8 w-8 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-150">Data Security</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Your comparison preferences and lists are stored locally in your browser, maintaining full privacy. We only track generic click analytics to support our platform operations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
