import TasksBoard from "@/components/TasksBoard";
import GettingStarted from "@/components/GettingStarted";

export default function BoardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Task Board</h1>
        <p className="text-slate-500 text-sm mt-1">
          Drag cards across columns or use quick actions. Completing a task automatically updates its linked skill and XP.
        </p>
      </div>
      <GettingStarted />
      <TasksBoard />
    </div>
  );
}