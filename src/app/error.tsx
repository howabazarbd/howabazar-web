"use client";
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
      <h2 className="text-xl font-extrabold text-gray-900">Something went wrong</h2>
      <button type="button" onClick={reset} className="mt-4 rounded-lg bg-brand-red px-5 py-2 text-sm font-bold text-white">Try Again</button>
    </div>
  );
}