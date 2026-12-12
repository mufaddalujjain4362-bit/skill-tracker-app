import Link from "next/link";
import DashboardView from "@/components/DashboardView";
import PortfolioShare from "@/components/PortfolioShare";
import DeleteAccountButton from "@/components/DeleteAccountButton";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time summary computed from your completed tasks, attached evidence, and tracked skills.
          </p>
        </div>
        <Link
          href="/board"
          className="border border-slate-300 bg-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          + Complete More Tasks
        </Link>
      </div>

      <DashboardView />
      <PortfolioShare />

      <div className="border-t border-slate-200 pt-6">
        <DeleteAccountButton />
      </div>
    </div>
  );
}