"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error("ErrorBoundary caught an error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center text-center p-6 bg-white dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm max-w-md mx-auto my-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 mb-4 animate-bounce">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Something went wrong!</h2>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
        An unexpected error occurred. We have logged this error and will look into it.
      </p>
      {error.digest && (
        <code className="mt-3 px-2 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded text-xs">
          Digest: {error.digest}
        </code>
      )}
      <Button
        onClick={() => reset()}
        className="mt-6 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-sm font-medium"
      >
        Try again
      </Button>
    </div>
  );
}
