import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import Prediction from "@/models/Prediction";
import Match from "@/models/Match";
import DashboardHeader from "@/components/DashboardHeader";
import Link from "next/link";
import { Trophy, Globe, MapPin, Shield, CheckCircle, Star, Swords } from "lucide-react";

export const dynamic = "force-dynamic";

const TEAMS = ["Argentina", "Brazil", "Portugal", "France", "Germany", "England", "Spain", "Italy"];
const STATES = ["Kerala", "West Bengal", "Goa", "Maharashtra", "Delhi", "Karnataka", "Tamil Nadu"];

interface LeaderboardUser {
  _id: any;
  username: string;
  favoriteTeam: string;
  state: string;
  points: number;
  badges: string[];
}

export default async function LeaderboardsPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; team?: string; tab?: string }>;
}) {
  const params = await searchParams;
  const activeTab = params.tab || "national";
  const selectedState = params.state || "";
  const selectedTeam = params.team || "";

  await dbConnect();

  // 1. Fetch filtered users list
  let userQuery: any = {};
  if (activeTab === "state" && selectedState) {
    userQuery.state = selectedState;
  } else if (activeTab === "team" && selectedTeam) {
    userQuery.favoriteTeam = selectedTeam;
  }

  const users: LeaderboardUser[] = await User.find(userQuery)
    .sort({ points: -1 })
    .select("username favoriteTeam state points badges")
    .lean() as any;

  // 2. Fetch codebase Fanbase Accuracy Rankings
  // We query all finished predictions to see which team's supporters are most accurate!
  let codebaseAccuracyRankings: Array<{ team: string; accuracy: number; total: number; correct: number }> = [];

  try {
    const finishedMatches = await Match.find({ status: "finished" }).select("_id").lean();
    const finishedMatchIds = finishedMatches.map((m) => m._id);

    // Fetch predictions for finished matches and join user details
    const finishedPredictions = await Prediction.find({ matchId: { $in: finishedMatchIds } })
      .populate("userId", "favoriteTeam")
      .lean();

    const teamStats: Record<string, { total: number; correct: number }> = {};

    finishedPredictions.forEach((pred: any) => {
      const favTeam = pred.userId?.favoriteTeam;
      if (!favTeam) return;

      if (!teamStats[favTeam]) {
        teamStats[favTeam] = { total: 0, correct: 0 };
      }

      teamStats[favTeam].total += 1;
      // pointsEarned >= 5 means they guessed the winner correctly
      if (pred.pointsEarned >= 5) {
        teamStats[favTeam].correct += 1;
      }
    });

    codebaseAccuracyRankings = Object.keys(teamStats).map((team) => {
      const { total, correct } = teamStats[team];
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
      return { team, accuracy, total, correct };
    });

    // Sort by accuracy descending
    codebaseAccuracyRankings.sort((a, b) => b.accuracy - a.accuracy || b.total - a.total);
  } catch (error) {
    console.error("Failed to compute fanbase accuracy rankings:", error);
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950">
      <DashboardHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full space-y-8">
        {/* Banner Section */}
        <div className="relative glass p-6 sm:p-8 rounded-3xl border border-zinc-800 flex flex-col sm:flex-row justify-between items-center gap-6 overflow-hidden">
          <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-emerald-500/5 blur-3xl pointer-events-none" />
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-white">THE CHAMPIONS BOARD</h2>
            <p className="text-xs text-zinc-400">Track the football gurus, rival states, and the smartest fanbase in India.</p>
          </div>
          <Trophy className="w-12 h-12 text-amber-400 shrink-0" />
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2.5 border-b border-zinc-900 pb-3 text-xs sm:text-sm">
          <Link
            href="/leaderboards?tab=national"
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition-all ${
              activeTab === "national" ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/10" : "bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 border border-zinc-900"
            }`}
          >
            <Globe className="w-4 h-4" />
            National Leaderboard
          </Link>
          <Link
            href={`/leaderboards?tab=state${selectedState ? `&state=${selectedState}` : ""}`}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition-all ${
              activeTab === "state" ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/10" : "bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 border border-zinc-900"
            }`}
          >
            <MapPin className="w-4 h-4" />
            State Leaderboards
          </Link>
          <Link
            href={`/leaderboards?tab=team${selectedTeam ? `&team=${selectedTeam}` : ""}`}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition-all ${
              activeTab === "team" ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/10" : "bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 border border-zinc-900"
            }`}
          >
            <Shield className="w-4 h-4" />
            Team Leaderboards
          </Link>
          <Link
            href="/leaderboards?tab=accuracy"
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition-all ${
              activeTab === "accuracy" ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/10" : "bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 border border-zinc-900"
            }`}
          >
            <Swords className="w-4 h-4" />
            Fanbase Accuracy
          </Link>
        </div>

        {/* Tab Content Filters */}
        {activeTab === "state" && (
          <div className="flex items-center gap-3 bg-zinc-900/20 p-4 rounded-2xl border border-zinc-900 flex-wrap">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Select State:</span>
            <div className="flex flex-wrap gap-2">
              {STATES.map((st) => (
                <Link
                  key={st}
                  href={`/leaderboards?tab=state&state=${encodeURIComponent(st)}`}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    selectedState === st
                      ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                      : "bg-zinc-900/40 border-zinc-850 hover:text-zinc-200 text-zinc-400"
                  }`}
                >
                  {st}
                </Link>
              ))}
            </div>
          </div>
        )}

        {activeTab === "team" && (
          <div className="flex items-center gap-3 bg-zinc-900/20 p-4 rounded-2xl border border-zinc-900 flex-wrap">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Select Fanbase:</span>
            <div className="flex flex-wrap gap-2">
              {TEAMS.map((t) => (
                <Link
                  key={t}
                  href={`/leaderboards?tab=team&team=${encodeURIComponent(t)}`}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    selectedTeam === t
                      ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                      : "bg-zinc-900/40 border-zinc-850 hover:text-zinc-200 text-zinc-400"
                  }`}
                >
                  {t}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Display rankings table */}
        {activeTab !== "accuracy" ? (
          <div className="glass rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-zinc-900/40 border-b border-zinc-900 text-zinc-550 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-6 py-4 w-20 text-center">Rank</th>
                    <th className="px-6 py-4">Username</th>
                    <th className="px-6 py-4">Favorite Team</th>
                    <th className="px-6 py-4">State</th>
                    <th className="px-6 py-4">Badges</th>
                    <th className="px-6 py-4 text-right pr-8">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {users.length > 0 ? (
                    users.map((user, idx) => {
                      const isTop3 = idx < 3;
                      return (
                        <tr key={user._id.toString()} className="hover:bg-zinc-900/10 transition-colors">
                          <td className="px-6 py-4 text-center">
                            <span
                              className={`font-display font-black text-sm inline-flex items-center justify-center w-6 h-6 rounded-full ${
                                isTop3
                                  ? idx === 0
                                    ? "bg-amber-400 text-zinc-950"
                                    : idx === 1
                                    ? "bg-zinc-400 text-zinc-950"
                                    : "bg-amber-600 text-zinc-950"
                                  : "text-zinc-500"
                              }`}
                            >
                              {idx + 1}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-semibold text-zinc-100">@{user.username}</td>
                          <td className="px-6 py-4 text-zinc-300">
                            <span className="inline-flex items-center gap-1.5 text-xs bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-850">
                              <Shield className="w-3.5 h-3.5 text-emerald-400" />
                              {user.favoriteTeam}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-zinc-400 text-xs">{user.state}</td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              {user.badges.slice(0, 2).map((b) => (
                                <span
                                  key={b}
                                  className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[9px] font-extrabold px-2 py-0.5 rounded-lg"
                                >
                                  {b}
                                </span>
                              ))}
                              {user.badges.length > 2 && (
                                <span className="text-[9px] text-zinc-500 font-bold px-1.5 py-0.5">
                                  +{user.badges.length - 2} more
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right pr-8 font-display font-black text-base text-emerald-400">
                            {user.points} <span className="text-xs text-zinc-500 font-semibold font-sans">pts</span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-zinc-550 italic">
                        No competitors found for this criteria. Invite your friends to start predictions!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Fanbase Accuracy Tab */
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {codebaseAccuracyRankings.length > 0 ? (
              codebaseAccuracyRankings.map((rank, idx) => (
                <div
                  key={rank.team}
                  className="glass p-5 rounded-3xl relative overflow-hidden card-stadium flex flex-col justify-between"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Swords className="w-20 h-20 text-emerald-400" />
                  </div>

                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="font-display font-black text-lg text-white">#{idx + 1} {rank.team} Fans</span>
                      <span className="font-display font-black text-2xl text-emerald-400">{rank.accuracy}%</span>
                    </div>

                    <div className="space-y-1 mt-2">
                      <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden border border-zinc-900">
                        <div
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full"
                          style={{ width: `${rank.accuracy}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-zinc-500 font-bold pt-1">
                        <span>Accuracy Rating</span>
                        <span>{rank.correct} / {rank.total} Win-Guesses</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-zinc-900 pt-4 text-[10px] text-zinc-500 italic">
                    Calculated by dividing correct outcome predictions by total submitted predictions from supporters of {rank.team}.
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-zinc-550 italic bg-zinc-900/10 border border-zinc-900 border-dashed rounded-3xl">
                Insufficient data to compile accuracy ratings. Complete matches are required to compute accuracy scores.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
