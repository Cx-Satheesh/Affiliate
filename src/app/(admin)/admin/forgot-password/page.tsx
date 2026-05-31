"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      toast.success("Password reset instructions sent!");
    }, 1500);
  };

  return (
    <div className="w-full max-w-md p-4">
      <Card className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-xl rounded-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
            {success ? <CheckCircle2 className="h-6 w-6 text-emerald-500" /> : <KeyRound className="h-6 w-6" />}
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-150">
            {success ? "Instructions Sent" : "Forgot Password?"}
          </CardTitle>
          <CardDescription className="text-xs text-zinc-400">
            {success
              ? "We have emailed you reset instructions if the account exists"
              : "Enter your email address to receive password reset instructions"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="p-3 text-center text-xs text-zinc-550 dark:text-zinc-400 bg-emerald-50/20 dark:bg-emerald-950/15 border border-emerald-100 dark:border-emerald-900 rounded-xl leading-relaxed font-semibold">
              Please check your email inbox for further instructions to reset your password. The link will expire in 1 hour.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@affiliatepro.com"
                  required
                  disabled={loading}
                  className="h-10 border-zinc-200 focus-visible:ring-indigo-500 bg-zinc-50/50 dark:bg-zinc-900/30 text-sm"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-md mt-2"
              >
                {loading ? "Sending link..." : "Send Reset Link"}
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-2 border-t border-zinc-100 dark:border-zinc-900 pt-4 text-center">
          <Link href="/admin/login" className="text-xs font-semibold text-indigo-600 hover:text-indigo-500">
            Back to Login
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
