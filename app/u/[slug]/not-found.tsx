import Link from "next/link";

export default function PortfolioNotFound() {
  return (
    <div className="min-h-screen grid place-items-center p-6 text-center">
      <div>
        <p className="text-5xl">🔒</p>
        <h1 className="text-2xl font-bold mt-4">Portfolio not available</h1>
        <p className="text-slate-500 mt-2 max-w-sm">
          This portfolio doesn&apos;t exist, or its owner hasn&apos;t made it public.
        </p>
        <Link href="/" className="inline-block mt-6 text-blue-700 font-medium">Go to Skill Tracker →</Link>
      </div>
    </div>
  );
}