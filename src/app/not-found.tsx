import Link from "next/link";
export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
      <div className="text-5xl mb-3">🛍️</div>
      <h2 className="text-2xl font-extrabold text-gray-900">Page Not Found</h2>
      <Link href="/" className="mt-5 rounded-lg bg-brand-red px-5 py-2.5 text-sm font-bold text-white">Back to HowaMall</Link>
    </div>
  );
}