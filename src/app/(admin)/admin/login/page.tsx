"use client";

import { useState } from "react";
import { signInAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldAlert, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await signInAction(formData);

      if (!response.success) {
        setError(response.error || "Authentication failed");
        toast.error(response.error || "Authentication failed");
      } else {
        toast.success("Successfully logged in!");
        // Redirect is handled inside signInAction server side or we trigger reload
        window.location.href = "/admin";
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred. Please try again.");
      toast.error("Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-4">
      <Card className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-xl rounded-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-150">
            Admin Portal Login
          </CardTitle>
          <CardDescription className="text-xs text-zinc-400">
            Enter your credentials to access the administrative dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 text-xs font-semibold border border-red-100 dark:border-red-900/50">
                {error}
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                Email Address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="admin@affiliatepro.com"
                required
                disabled={loading}
                className="h-10 border-zinc-200 focus-visible:ring-indigo-500 bg-zinc-50/50 dark:bg-zinc-900/30 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Password
                </Label>
                <Link
                  href="/admin/forgot-password"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                disabled={loading}
                className="h-10 border-zinc-200 focus-visible:ring-indigo-500 bg-zinc-50/50 dark:bg-zinc-900/30 text-sm"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-md mt-2 flex items-center justify-center gap-1.5"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 border-t border-zinc-100 dark:border-zinc-900 pt-4 text-center">
          <Link href="/" className="text-xs font-semibold text-zinc-500 hover:text-zinc-700">
            &larr; Back to Public Website
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
