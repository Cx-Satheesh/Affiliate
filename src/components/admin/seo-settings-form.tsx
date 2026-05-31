"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { updateSettingsAction } from "@/actions/settings.actions";
import { Loader2, Shield, Search } from "lucide-react";

interface SEOSettingsFormProps {
  initialSettings: {
    key: string;
    value: any;
    group: string;
  }[];
}

export function SEOSettingsForm({ initialSettings }: SEOSettingsFormProps) {
  const [loading, setLoading] = useState(false);

  // Group settings by group key
  const settingsByGroup = initialSettings.reduce(
    (acc, setting) => {
      if (setting.group === "seo") {
        acc[setting.key] = setting.value;
      }
      return acc;
    },
    {} as Record<string, any>
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const seoSettings = {
      metaTitleTemplate: formData.get("metaTitleTemplate"),
      metaDescription: formData.get("metaDescription"),
      metaKeywords: formData.get("metaKeywords"),
      googleVerification: formData.get("googleVerification"),
      googleAnalyticsId: formData.get("googleAnalyticsId"),
    };

    try {
      const res = await updateSettingsAction(seoSettings, "seo");
      if (res.success) {
        toast.success("Global SEO configurations saved successfully!");
      } else {
        toast.error(res.error || "Failed to update SEO configurations");
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
      <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-150 dark:border-zinc-850 flex items-center gap-1.5">
        <Search className="h-4 w-4 text-indigo-500" /> Global Metadata Templates
      </h3>

      {/* Meta Title Template */}
      <div className="space-y-1.5">
        <Label htmlFor="metaTitleTemplate" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
          Site Title Suffix / Template
        </Label>
        <Input
          id="metaTitleTemplate"
          name="metaTitleTemplate"
          defaultValue={settingsByGroup.metaTitleTemplate || " | Compare Prices & Shop Smarter"}
          required
          placeholder="e.g. | Best Affiliate Deals in India"
          className="h-10"
        />
        <p className="text-[10px] text-zinc-400">Append suffix to page-specific metadata titles automatically</p>
      </div>

      {/* Meta Description */}
      <div className="space-y-1.5">
        <Label htmlFor="metaDescription" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
          Fallback Meta Description
        </Label>
        <Textarea
          id="metaDescription"
          name="metaDescription"
          defaultValue={settingsByGroup.metaDescription || "Find and compare prices of smartphones, laptops, electronics, and fashion across top stores in India."}
          required
          rows={3}
          placeholder="Write default fallback SEO description..."
          className="resize-none"
        />
        <p className="text-[10px] text-zinc-400">Default description for pages missing customized metadata tags</p>
      </div>

      {/* Meta Keywords */}
      <div className="space-y-1.5">
        <Label htmlFor="metaKeywords" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
          Global Default Keywords (Comma separated)
        </Label>
        <Input
          id="metaKeywords"
          name="metaKeywords"
          defaultValue={settingsByGroup.metaKeywords || "price comparison, online shopping deals, buy electronics online"}
          placeholder="e.g. compare electronics, shopping discounts, buy smart"
          className="h-10"
        />
      </div>

      <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-150 dark:border-zinc-850 pt-4 flex items-center gap-1.5">
        <Shield className="h-4 w-4 text-indigo-500" /> Site Ownership & Web Analytics
      </h3>

      {/* Google Site Verification */}
      <div className="space-y-1.5">
        <Label htmlFor="googleVerification" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
          Google Search Console Verification Tag
        </Label>
        <Input
          id="googleVerification"
          name="googleVerification"
          defaultValue={settingsByGroup.googleVerification || ""}
          placeholder="e.g. google-site-verification=xxxxxx"
          className="h-10 font-mono text-xs"
        />
      </div>

      {/* Google Analytics ID */}
      <div className="space-y-1.5">
        <Label htmlFor="googleAnalyticsId" className="text-xs font-bold text-zinc-650 dark:text-zinc-350">
          Google Analytics ID (G-XXXXXXXXXX)
        </Label>
        <Input
          id="googleAnalyticsId"
          name="googleAnalyticsId"
          defaultValue={settingsByGroup.googleAnalyticsId || ""}
          placeholder="e.g. G-H27JSB82KL"
          className="h-10 font-mono text-xs"
        />
      </div>

      {/* Save Button */}
      <div className="border-t border-zinc-150 dark:border-zinc-850 pt-6 flex items-center justify-end">
        <Button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg h-10 font-bold px-6 shadow-md flex items-center justify-center gap-1.5"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Save SEO Configurations
        </Button>
      </div>
    </form>
  );
}
