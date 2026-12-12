import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import TopNav from "@/components/TopNav";

export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = (session.user as { id?: string }).id;
  await connectDB();
  const dbUser = (await User.findById(userId).lean()) as
    | { name?: string; xp?: number; streak?: number }
    | null;
  if (!dbUser) redirect("/login");

  return (
    <div className="min-h-screen">
      <TopNav name={dbUser.name ?? "User"} xp={dbUser.xp ?? 0} streak={dbUser.streak ?? 0} />
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}