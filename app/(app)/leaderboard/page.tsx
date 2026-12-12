import LeaderboardTable from "@/components/LeaderboardTable";

export default function LeaderboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">XP Leaderboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Rankings update whenever you complete tasks or attach skill evidence.
        </p>
      </div>
      <LeaderboardTable />
    </div>
  );
}