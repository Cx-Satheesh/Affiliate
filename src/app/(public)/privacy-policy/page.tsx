import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 mb-6 font-semibold">
        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-900 dark:text-zinc-300 font-bold">Privacy Policy</span>
      </nav>

      <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50">Privacy Policy</h1>
      <p className="text-xs text-zinc-400 dark:text-zinc-550">Last updated: May 31, 2026</p>

      <div className="text-sm text-zinc-600 dark:text-zinc-350 space-y-4 leading-relaxed">
        <p>
          At AffiliatePro, we take your privacy seriously. This privacy policy describes what information we collect and how we use it to provide a better shopping experience.
        </p>

        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 pt-4">1. Information We Collect</h2>
        <p>
          We do not require user registration to browse our price comparison lists. The only personal data we collect is information you voluntarily submit, such as your email address when joining our newsletter, or details provided via the Contact Form.
        </p>
        <p>
          We automatically collect non-personal analytics details when you browse the site (e.g. IP address, browser type, device type) and tracking parameters when you click on outbound links to retailer sites.
        </p>

        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 pt-4">2. Cookies</h2>
        <p>
          We use standard browser cookies to save client-side preferences (such as your compare products list) and log anonymous session analytics.
        </p>

        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 pt-4">3. Third Party Links</h2>
        <p>
          Our platform links to external retailer websites (e.g., Amazon, Flipkart). We do not control and are not responsible for the privacy practices of external merchants.
        </p>
      </div>
    </div>
  );
}
