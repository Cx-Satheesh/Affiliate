export function LoadingSpinner({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="relative w-10 h-10">
        <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-indigo-100 dark:border-zinc-800"></div>
        <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
      </div>
    </div>
  );
}

export function LoadingPage() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center">
      <LoadingSpinner />
      <p className="mt-4 text-sm text-zinc-500 animate-pulse">Loading...</p>
    </div>
  );
}
