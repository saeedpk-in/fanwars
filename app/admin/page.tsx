import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import Match from "@/models/Match";
import Comment from "@/models/Comment";
import HotTake from "@/models/HotTake";
import DashboardHeader from "@/components/DashboardHeader";
import AdminClient from "@/components/AdminClient";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return null; // Next.js middleware blocks this, but safety block
  }

  await dbConnect();

  // 1. Fetch matches
  const dbMatches = await Match.find({}).sort({ kickoffTime: 1 }).lean();
  const formattedMatches = dbMatches.map((m: any) => ({
    _id: m._id.toString(),
    teamA: m.teamA,
    teamB: m.teamB,
    kickoffTime: m.kickoffTime.toISOString(),
    status: m.status,
    resultA: m.resultA,
    resultB: m.resultB,
    stage: m.stage,
  }));

  // 2. Fetch flagged/reported comments
  const dbComments = await Comment.find({
    $or: [{ isFlagged: true }, { reported: true }],
  })
    .populate("userId", "username")
    .lean();

  const formattedComments = dbComments.map((c: any) => ({
    _id: c._id.toString(),
    content: c.content,
    userId: {
      username: c.userId?.username || "anonymous",
    },
    reported: c.reported,
    isFlagged: c.isFlagged,
  }));

  // 3. Fetch active hot takes
  const dbTakes = await HotTake.find({ status: "active" })
    .populate("authorId", "username")
    .lean();

  const formattedTakes = dbTakes.map((t: any) => ({
    _id: t._id.toString(),
    content: t.content,
    authorId: {
      username: t.authorId?.username || "anonymous",
    },
    status: t.status,
  }));

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950">
      <DashboardHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full space-y-6">
        {/* Banner Section */}
        <div className="relative glass p-6 sm:p-8 rounded-3xl border border-zinc-850 flex flex-col sm:flex-row justify-between items-center gap-6 overflow-hidden">
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-amber-500/5 blur-3xl pointer-events-none" />
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-white">ADMIN CONTROLS</h2>
            <p className="text-xs text-zinc-400 font-semibold">Manage the FIFA World Cup 2026 matches, results, debates, and fan conduct.</p>
          </div>
          <ShieldCheck className="w-12 h-12 text-amber-500 shrink-0" />
        </div>

        <AdminClient
          matches={formattedMatches}
          flaggedComments={formattedComments}
          activeTakes={formattedTakes}
        />
      </main>
    </div>
  );
}
