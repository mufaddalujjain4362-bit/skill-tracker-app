import ProgressCharts from "@/components/ProgressCharts";
import DeleteAccountButton from "@/components/DeleteAccountButton";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Real-time summary computed from your completed tasks, evidence, and tracked skills.
        </p>
      </div>
      <ProgressCharts />
      <div className="border-t border-slate-200 pt-6">
        <DeleteAccountButton />
      </div>
    </div>
  );
}