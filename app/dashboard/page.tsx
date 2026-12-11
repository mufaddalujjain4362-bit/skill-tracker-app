import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import SignOutButton from "@/components/SignOutButton";
import SkillsManager from "@/components/SkillsManager";
import DeleteAccountButton from "@/components/DeleteAccountButton";
import TasksBoard from "@/components/TasksBoard";
import EvidenceManager from "@/components/EvidenceManager";
import ProgressCharts from "@/components/ProgressCharts";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = (session.user as { id?: string }).id;
  await connectDB();
  const dbUser = (await User.findById(userId).lean()) as
    | { xp?: number; streak?: number }
    | null;

  if (!dbUser) redirect("/login");

    return (
      <main className="min-h-screen p-8 max-w-5xl mx-auto space-y-10">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Welcome, {session.user.name}</h1>
            <p className="text-gray-600">{session.user.email}</p>
          </div>
          <SignOutButton />
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3">Progress</h2>
          <ProgressCharts />
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3">Tasks</h2>
          <TasksBoard initialXp={dbUser?.xp ?? 0} initialStreak={dbUser?.streak ?? 0} />
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3">Skills</h2>
          <SkillsManager />
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3">Evidence</h2>
          <EvidenceManager />
        </div>

        <div className="border-t pt-6">
          <DeleteAccountButton />
        </div>
      </main>
    );
}