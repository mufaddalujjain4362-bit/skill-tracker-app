import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import TasksBoard from "@/components/TasksBoard";

export default async function BoardPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  await connectDB();
  const u = (await User.findById(userId).lean()) as { xp?: number; streak?: number } | null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Task Board</h1>
        <p className="text-slate-500 text-sm mt-1">
          Completing a task automatically updates your XP and streak.
        </p>
      </div>
      <TasksBoard initialXp={u?.xp ?? 0} initialStreak={u?.streak ?? 0} />
    </div>
  );
}