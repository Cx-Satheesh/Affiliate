"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { updateSettingsAction } from "@/actions/settings.actions";
import { Loader2, Settings, Globe, Mail, Coins, Bot } from "lucide-react";

interface SettingsFormProps {
  initialSettings: {
    key: string;
    value: any;
    group: string;
  }[];
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(false);

  // Group settings by group key
  const settingsByGroup = initialSettings.reduce(
    (acc, setting) => {
      if (!acc[setting.group]) {
        acc[setting.group] = {};
      }
      acc[setting.group][setting.key] = setting.value;
      return acc;
    },
    {} as Record<string, Record<string, any>>
  );

  // Fallbacks
  const general = settingsByGroup["general"] || {};
  const contact = settingsByGroup["contact"] || {};
  const currency = settingsByGroup["currency"] || {};
  const ai = settingsByGroup["ai"] || {};

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const settingsToSave: Record<string, any> = {};

    // Collect fields based on active tab
    if (activeTab === "general") {
      settingsToSave.siteName = formData.get("siteName");
      settingsToSave.siteTagline = formData.get("siteTagline");
      settingsToSave.siteUrl = formData.get("siteUrl");
    } else if (activeTab === "contact") {
      settingsToSave.contactEmail = formData.get("contactEmail");
      settingsToSave.contactPhone = formData.get("contactPhone");
      settingsToSave.contactAddress = formData.get("contactAddress");
    } else if (activeTab === "currency") {
      settingsToSave.currencyCode = formData.get("currencyCode");
      settingsToSave.currencySymbol = formData.get("currencySymbol");
    } else if (activeTab === "ai") {
      settingsToSave.aiProvider = formData.get("aiProvider");
      settingsToSave.aiPromptTemplate = formData.get("aiPromptTemplate");
    }

    try {
      const res = await updateSettingsAction(settingsToSave, activeTab);
      if (res.success) {
        toast.success(`${activeTab.toUpperCase()} settings saved successfully!`);
      } else {
        toast.error(res.error || "Failed to update settings");
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "general", label: "General & Branding", icon: Globe },
    { id: "contact", label: "Contact Details", icon: Mail },
    { id: "currency", label: "Currency Config", icon: Coins },
    { id: "ai", label: "AI Generator Service", icon: Bot },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
      {/* Sidebar Tabs */}
      <div className="flex flex-col gap-1 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-sm md:col-span-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-left transition-all ${
                activeTab === tab.id
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/40 shadow-sm"
                  : "text-zinc-550 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Settings Form Body */}
      <div className="md:col-span-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {activeTab === "general" && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-850 flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-indigo-500" /> General & Branding
              </h3>

              {/* Site Name */}
              <div className="space-y-1.5">
                <Label htmlFor="siteName" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">Site Title / Name</Label>
                <Input
                  id="siteName"
                  name="siteName"
                  defaultValue={general.siteName || "AffiliatePro"}
                  required
                  placeholder="e.g. Affiliate Pro India"
                  className="h-10"
                />
              </div>

              {/* Tagline */}
              <div className="space-y-1.5">
                <Label htmlFor="siteTagline" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">Site Tagline</Label>
                <Input
                  id="siteTagline"
                  name="siteTagline"
                  defaultValue={general.siteTagline || "Compare & Save on Top Brands"}
                  placeholder="e.g. Best Deals, Compare Prices, Shop Smarter"
                  className="h-10"
                />
              </div>

              {/* Site URL */}
              <div className="space-y-1.5">
                <Label htmlFor="siteUrl" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">Canonical Website URL</Label>
                <Input
                  id="siteUrl"
                  name="siteUrl"
                  type="url"
                  defaultValue={general.siteUrl || "https://affiliatepro.in"}
                  placeholder="e.g. https://www.affiliatepro.in"
                  className="h-10"
                />
              </div>
            </div>
          )}

          {activeTab === "contact" && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-850 flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-indigo-500" /> Contact Details
              </h3>

              {/* Contact Email */}
              <div className="space-y-1.5">
                <Label htmlFor="contactEmail" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">Support / Contact Email</Label>
                <Input
                  id="contactEmail"
                  name="contactEmail"
                  type="email"
                  defaultValue={contact.contactEmail || "support@affiliatepro.in"}
                  required
                  placeholder="e.g. support@affiliatepro.in"
                  className="h-10"
                />
              </div>

              {/* Contact Phone */}
              <div className="space-y-1.5">
                <Label htmlFor="contactPhone" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">Support Phone Number</Label>
                <Input
                  id="contactPhone"
                  name="contactPhone"
                  defaultValue={contact.contactPhone || "+91 98765 43210"}
                  placeholder="e.g. +91 99999 88888"
                  className="h-10"
                />
              </div>

              {/* Contact Address */}
              <div className="space-y-1.5">
                <Label htmlFor="contactAddress" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">Corporate Address</Label>
                <Textarea
                  id="contactAddress"
                  name="contactAddress"
                  defaultValue={contact.contactAddress || "Bengaluru, Karnataka, India"}
                  rows={3}
                  placeholder="Street, City, Zip Code"
                  className="resize-none"
                />
              </div>
            </div>
          )}

          {activeTab === "currency" && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-850 flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-indigo-500" /> Currency Settings
              </h3>

              {/* Currency Code */}
              <div className="space-y-1.5">
                <Label htmlFor="currencyCode" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">Base Currency Code</Label>
                <Input
                  id="currencyCode"
                  name="currencyCode"
                  defaultValue={currency.currencyCode || "INR"}
                  required
                  placeholder="e.g. INR, USD, EUR"
                  className="h-10 font-mono"
                />
              </div>

              {/* Currency Symbol */}
              <div className="space-y-1.5">
                <Label htmlFor="currencySymbol" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">Display Symbol</Label>
                <Input
                  id="currencySymbol"
                  name="currencySymbol"
                  defaultValue={currency.currencySymbol || "₹"}
                  required
                  placeholder="e.g. ₹, $, €"
                  className="h-10 font-mono"
                />
              </div>
            </div>
          )}

          {activeTab === "ai" && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-850 flex items-center gap-1.5">
                <Bot className="h-4 w-4 text-indigo-500" /> AI Generator Service
              </h3>

              {/* AI Provider */}
              <div className="space-y-1.5">
                <Label htmlFor="aiProvider" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">AI Service Provider</Label>
                <select
                  id="aiProvider"
                  name="aiProvider"
                  defaultValue={ai.aiProvider || "MOCK"}
                  className="w-full h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="MOCK">Mock AI Service (Local Sandbox)</option>
                  <option value="OPENAI">OpenAI API (ChatGPT)</option>
                  <option value="GEMINI">Google Gemini Pro API</option>
                  <option value="CLAUDE">Anthropic Claude API</option>
                </select>
              </div>

              {/* AI Prompt Template */}
              <div className="space-y-1.5">
                <Label htmlFor="aiPromptTemplate" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">System Instruction Prompt</Label>
                <Textarea
                  id="aiPromptTemplate"
                  name="aiPromptTemplate"
                  defaultValue={
                    ai.aiPromptTemplate ||
                    "You are a professional copywriter. Write a highly engaging, SEO-optimized product description including bulleted key specifications."
                  }
                  rows={4}
                  placeholder="e.g. Act as a copywriter..."
                  className="resize-none"
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 flex items-center justify-end">
            <Button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg h-10 font-bold px-6 shadow-md flex items-center justify-center gap-1.5"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Save {activeTab.toUpperCase()} Settings
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
