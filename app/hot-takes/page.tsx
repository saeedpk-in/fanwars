import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import HotTake from "@/models/HotTake";
import DashboardHeader from "@/components/DashboardHeader";
import HotTakesClient from "@/components/HotTakesClient";
import { Flame } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HotTakesPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return null; // Safety fallback
  }

  await dbConnect();

  // Query all hot takes (active and resolved) sorted by creation date
  const dbTakes = await HotTake.find({})
    .populate("authorId", "username favoriteTeam")
    .sort({ createdAt: -1 })
    .lean();

  const formattedTakes = dbTakes.map((take: any) => ({
    _id: take._id.toString(),
    content: take.content,
    agreeVotes: take.agreeVotes.map((id: any) => id.toString()),
    disagreeVotes: take.disagreeVotes.map((id: any) => id.toString()),
    status: take.status,
    authorId: {
      _id: take.authorId?._id?.toString() || "",
      username: take.authorId?.username || "anonymous",
      favoriteTeam: take.authorId?.favoriteTeam || "None",
    },
    createdAt: take.createdAt.toISOString(),
  }));

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950">
      <DashboardHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full space-y-6">
        {/* Banner Section */}
        <div className="relative glass p-6 sm:p-8 rounded-3xl border border-zinc-800 flex flex-col sm:flex-row justify-between items-center gap-6 overflow-hidden">
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-emerald-500/5 blur-3xl pointer-events-none" />
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-white">HOT TAKES ARENA</h2>
            <p className="text-xs text-zinc-400">Post bold claims, challenge public consensus, and gain points for accurate predictions.</p>
          </div>
          <Flame className="w-12 h-12 text-amber-500 shrink-0" />
        </div>

        <HotTakesClient initialTakes={formattedTakes} currentUserId={session.user.id} />
      </main>
    </div>
  );
}
