import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import Match from "@/models/Match";
import Prediction from "@/models/Prediction";
import HotTake from "@/models/HotTake";
import DashboardHeader from "@/components/DashboardHeader";
import ProfileAvatar from "@/components/ProfileAvatar";
import Link from "next/link";
import { Trophy, Calendar, CheckCircle, Award, Shield, ArrowRight, Star, Flame, MapPin, Swords } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return null; // Should be handled by middleware, but safety fallback
  }

  await dbConnect();

  // 1. Fetch current user data for live points and badges
  const dbUser = await User.findById(session.user.id).lean();
  
  // 2. Fetch matches (upcoming & past)
  const matches = await Match.find({})
    .sort({ kickoffTime: 1 })
    .lean();

  const upcomingMatches = matches.filter((m) => m.status === "scheduled");
  const finishedMatches = matches.filter((m) => m.status === "finished").reverse().slice(0, 5);

  // 3. Fetch predictions by this user
  const userPredictions = await Prediction.find({ userId: session.user.id }).lean();
  const predictionsMap: Record<string, any> = {};
  userPredictions.forEach((pred) => {
    predictionsMap[pred.matchId.toString()] = pred;
  });

  // 4. Fetch recent hot takes
  const hotTakes = await HotTake.find({ status: "active" })
    .populate("authorId", "username")
    .sort({ createdAt: -1 })
    .limit(3)
    .lean();

  // 5. Fetch top 3 global leaderboard
  const topUsers = await User.find({})
    .sort({ points: -1 })
    .limit(3)
    .select("username points favoriteTeam state")
    .lean();

  const userPoints = dbUser?.points ?? 0;
  const userBadges = dbUser?.badges ?? [];

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950">
      <DashboardHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full grid md:grid-cols-3 gap-8">
        
        {/* Left Column: User Profile Stats & Top Leaderboards */}
        <div className="space-y-8">
          {/* User Profile Card */}
          <div className="glass p-6 rounded-3xl relative overflow-hidden card-stadium">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Award className="w-24 h-24 text-emerald-400" />
            </div>

            <div className="flex items-center gap-4 mb-6">
              <ProfileAvatar
                username={dbUser?.username || ""}
                favoriteTeam={dbUser?.favoriteTeam || ""}
                initialProfileImage={dbUser?.profileImage || ""}
              />
              <div>
                <h2 className="font-display font-black text-xl text-white">{dbUser?.username}</h2>
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mt-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Supporting {dbUser?.favoriteTeam}</span>
                  <span>•</span>
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{dbUser?.state}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-zinc-900/40 p-4 rounded-2xl border border-zinc-900">
              <div className="flex flex-col">
                <span className="text-zinc-500 text-[10px] uppercase tracking-wider font-semibold">Total Points</span>
                <span className="font-display font-black text-2xl text-emerald-400 mt-1">{userPoints} pts</span>
              </div>
              <div className="flex flex-col border-l border-zinc-800 pl-4">
                <span className="text-zinc-500 text-[10px] uppercase tracking-wider font-semibold">Rank</span>
                <span className="font-display font-black text-2xl text-indigo-400 mt-1">
                  #{topUsers.findIndex((u) => u._id.toString() === session.user.id) + 1 || "N/A"}
                </span>
              </div>
            </div>

            {/* Badges Earned */}
            <div className="mt-6">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-400" />
                Badges Achieved ({userBadges.length})
              </h3>
              {userBadges.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {userBadges.map((badge: string) => (
                    <span
                      key={badge}
                      className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm"
                    >
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {badge}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-zinc-500 italic bg-zinc-900/20 py-3 text-center rounded-xl border border-zinc-900 border-dashed">
                  No badges earned yet. Submit predictions to win!
                </div>
              )}
            </div>
          </div>

          {/* Mini-Leaderboard */}
          <div className="glass p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                Top Predictors
              </h3>
              <Link href="/leaderboards" className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1 hover:underline">
                View All
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {topUsers.map((user: any, idx: number) => (
                <div key={user._id.toString()} className="flex items-center justify-between bg-zinc-900/20 border border-zinc-900 p-3 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className={`font-display font-black text-sm w-5 text-center ${
                      idx === 0 ? "text-amber-400" : idx === 1 ? "text-zinc-400" : "text-amber-600"
                    }`}>
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-zinc-200">{user.username}</div>
                      <div className="text-[10px] text-zinc-500">
                        {user.favoriteTeam} Fan • {user.state}
                      </div>
                    </div>
                  </div>
                  <span className="font-display font-bold text-sm text-zinc-300">{user.points} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center/Right Columns: Matches & Hot Takes */}
        <div className="md:col-span-2 space-y-8">
          {/* Upcoming Matches list */}
          <div className="glass p-6 rounded-3xl space-y-6">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Active Predictions
            </h3>

            {upcomingMatches.length > 0 ? (
              <div className="space-y-4">
                {upcomingMatches.map((match: any) => {
                  const userPrediction = predictionsMap[match._id.toString()];
                  return (
                    <div
                      key={match._id.toString()}
                      className="bg-zinc-900/10 border border-zinc-900 rounded-3xl overflow-hidden hover-glow flex flex-col gap-4 p-4"
                    >
                      {/* Enforced Aspect-Ratio Thumbnail Header */}
                      <div className="relative w-full aspect-[16/9] sm:aspect-[2.4/1] overflow-hidden rounded-2xl bg-zinc-950 border border-zinc-850">
                        {match.thumbnail ? (
                          <img
                            src={match.thumbnail}
                            alt="Match Thumbnail"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-tr from-zinc-900 to-zinc-950 flex items-center justify-center">
                            <Swords className="w-8 h-8 text-zinc-800" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                        
                        {/* Stage Badge */}
                        <span className="absolute top-3 left-3 bg-zinc-950/80 border border-zinc-800 text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg text-zinc-400">
                          {match.stage}
                        </span>

                        {/* Countdown / Kickoff Badge */}
                        <span className="absolute bottom-3 right-3 bg-zinc-950/80 border border-zinc-800 text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg text-emerald-400">
                          {new Date(match.kickoffTime).toLocaleString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, day: "numeric", month: "short" })}
                        </span>
                      </div>

                      {/* Content details */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex-1 flex items-center justify-between w-full sm:w-auto px-2">
                          <div className="flex items-center gap-3 text-left w-[40%] justify-start">
                            {match.logoA && (
                              <img src={match.logoA} alt={match.teamA} className="w-7 h-7 object-contain rounded shrink-0 animate-in fade-in duration-200" />
                            )}
                            <div>
                              <span className="font-display font-extrabold text-sm block text-zinc-200">{match.teamA}</span>
                              <span className="text-[10px] text-zinc-500 uppercase tracking-widest block">Team A</span>
                            </div>
                          </div>
                          <span className="text-zinc-600 font-bold text-xs uppercase mx-2 shrink-0">VS</span>
                          <div className="flex items-center gap-3 text-right w-[40%] justify-end">
                            <div>
                              <span className="font-display font-extrabold text-sm block text-zinc-200">{match.teamB}</span>
                              <span className="text-[10px] text-zinc-500 uppercase tracking-widest block text-right">Team B</span>
                            </div>
                            {match.logoB && (
                              <img src={match.logoB} alt={match.teamB} className="w-7 h-7 object-contain rounded shrink-0 animate-in fade-in duration-200" />
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-zinc-900 pt-3 sm:pt-0 sm:pl-4 justify-between sm:justify-end">
                          {userPrediction ? (
                            <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl text-emerald-400 text-xs font-semibold">
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>{userPrediction.scoreA} - {userPrediction.scoreB}</span>
                            </div>
                          ) : (
                            <div className="text-[10px] text-zinc-500 italic">No forecast</div>
                          )}

                          <Link
                            href={`/matches/${match._id.toString()}`}
                            className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs px-4 py-2 rounded-xl transition-colors w-full sm:w-auto text-center"
                          >
                            {userPrediction ? "Edit" : "Predict"}
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-sm text-zinc-500 italic text-center py-8 bg-zinc-900/20 border border-zinc-900 border-dashed rounded-2xl">
                No upcoming matches scheduled. Check back soon!
              </div>
            )}
          </div>

          {/* Finished Matches & Results */}
          {finishedMatches.length > 0 && (
            <div className="glass p-6 rounded-3xl space-y-4">
              <h3 className="font-display font-bold text-base text-zinc-400 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-indigo-400" />
                Recent Results & Points
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {finishedMatches.map((match: any) => {
                  const pred = predictionsMap[match._id.toString()];
                  return (
                    <div
                      key={match._id.toString()}
                      className="bg-zinc-900/10 border border-zinc-900 rounded-3xl overflow-hidden hover-glow flex flex-col gap-3 p-3.5"
                    >
                      {/* Enforced Aspect-Ratio Thumbnail Header */}
                      <div className="relative w-full aspect-[16/9] overflow-hidden rounded-2xl bg-zinc-950 border border-zinc-850">
                        {match.thumbnail ? (
                          <img
                            src={match.thumbnail}
                            alt="Match Thumbnail"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-tr from-zinc-900 to-zinc-950 flex items-center justify-center">
                            <Swords className="w-6 h-6 text-zinc-800" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                        
                        <span className="absolute top-2.5 left-2.5 bg-zinc-950/80 border border-zinc-800 text-[8px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-md text-zinc-550">
                          {match.stage}
                        </span>
                        <span className="absolute bottom-2.5 right-2.5 bg-zinc-950/80 border border-zinc-800 text-[8px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-md text-zinc-650">
                          Ended
                        </span>
                      </div>

                      {/* Content details */}
                      <div className="flex items-center justify-between py-1 gap-2">
                        <div className="flex items-center gap-2 truncate w-[40%]">
                          {match.logoA && <img src={match.logoA} alt={match.teamA} className="w-5 h-5 object-contain shrink-0" />}
                          <span className="text-xs font-bold text-zinc-300 truncate">{match.teamA}</span>
                        </div>
                        <span className="font-display font-black text-sm text-white bg-zinc-900 px-2 py-0.5 rounded border border-zinc-850 shrink-0">
                          {match.resultA} - {match.resultB}
                        </span>
                        <div className="flex items-center gap-2 justify-end truncate w-[40%]">
                          <span className="text-xs font-bold text-zinc-300 truncate text-right">{match.teamB}</span>
                          {match.logoB && <img src={match.logoB} alt={match.teamB} className="w-5 h-5 object-contain shrink-0" />}
                        </div>
                      </div>

                      {pred ? (
                        <div className="flex items-center justify-between border-t border-zinc-905 pt-2 text-xs">
                          <span className="text-zinc-500">Your bet: {pred.scoreA}-{pred.scoreB}</span>
                          <span className={`font-bold ${pred.pointsEarned > 0 ? "text-emerald-400" : "text-zinc-500"}`}>
                            +{pred.pointsEarned} pts
                          </span>
                        </div>
                      ) : (
                        <div className="border-t border-zinc-905 pt-2 text-xs text-zinc-650 italic">
                          No prediction submitted
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Hot Takes feed */}
          {hotTakes.length > 0 && (
            <div className="glass p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-500" />
                  Active Hot Takes
                </h3>
                <Link href="/hot-takes" className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1 hover:underline">
                  All Hot Takes
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="space-y-4">
                {hotTakes.map((take: any) => {
                  const agrees = take.agreeVotes.length;
                  const disagrees = take.disagreeVotes.length;
                  const totalVotes = agrees + disagrees;
                  const agreePct = totalVotes > 0 ? Math.round((agrees / totalVotes) * 100) : 50;

                  return (
                    <div key={take._id.toString()} className="bg-zinc-900/20 border border-zinc-900 p-4 rounded-2xl flex flex-col justify-between hover-glow">
                      <div>
                        <div className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mb-1">
                          Posted by @{take.authorId.username}
                        </div>
                        <p className="text-sm font-semibold text-zinc-200 leading-snug">{take.content}</p>
                      </div>

                      <div className="mt-4 flex flex-col gap-2">
                        <div className="flex justify-between text-[10px] text-zinc-500 font-bold">
                          <span>Agree ({agrees})</span>
                          <span>Disagree ({disagrees})</span>
                        </div>
                        <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden flex">
                          <div className="bg-emerald-500 h-full" style={{ width: `${agreePct}%` }} />
                          <div className="bg-red-500 h-full flex-1" />
                        </div>
                        <Link
                          href="/hot-takes"
                          className="mt-2 text-center text-xs font-bold text-emerald-400 hover:underline"
                        >
                          Cast your vote & debate
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
