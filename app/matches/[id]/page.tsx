import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import Match from "@/models/Match";
import Prediction from "@/models/Prediction";
import Comment from "@/models/Comment";
import PollVote from "@/models/PollVote";
import DashboardHeader from "@/components/DashboardHeader";
import MatchPredictionForm from "@/components/MatchPredictionForm";
import MatchPollVoteForm from "@/components/MatchPollVoteForm";
import MatchCommentSection from "@/components/MatchCommentSection";
import ShareBattle from "@/components/ShareBattle";
import { getPollAnalytics } from "@/actions/pollActions";
import Link from "next/link";
import { ChevronLeft, Swords, Calendar, Award, Flame, Zap } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MatchBattlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id: matchId } = await params;
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return null; // Safety fallback
  }

  await dbConnect();

  // 1. Fetch match details
  const match = await Match.findById(matchId).lean();
  if (!match) {
    return (
      <div className="flex flex-col min-h-screen bg-zinc-950 items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-bold text-red-400">Match Not Found</h2>
          <Link href="/dashboard" className="text-sm text-emerald-400 underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isMatchFinished = match.status === "finished";
  const now = new Date();
  const isKickedOff = now >= new Date(match.kickoffTime);
  const isPredictionsClosed = isMatchFinished || isKickedOff;

  // 2. Fetch user's prediction (if any)
  const userPrediction = await Prediction.findOne({
    userId: session.user.id,
    matchId,
  }).lean();

  const serializedPrediction = userPrediction
    ? {
        predictedWinner: userPrediction.predictedWinner as "A" | "B" | "draw",
        scoreA: userPrediction.scoreA as number,
        scoreB: userPrediction.scoreB as number,
      }
    : null;

  // 3. Fetch user's poll vote (if any)
  const userPollVote = await PollVote.findOne({
    userId: session.user.id,
    matchId,
  }).lean();

  // 4. Fetch poll analytics
  const pollAnalytics = await getPollAnalytics(matchId);

  // 5. Fetch debate comments for this match
  const dbComments = await Comment.find({ matchId })
    .populate("userId", "username favoriteTeam state")
    .sort({ createdAt: -1 })
    .lean();

  // Format comments to match frontend interface
  const formattedComments = dbComments.map((c: any) => ({
    _id: c._id.toString(),
    content: c.content,
    userId: {
      _id: c.userId?._id?.toString() || "",
      username: c.userId?.username || "anonymous",
      favoriteTeam: c.userId?.favoriteTeam || "None",
      state: c.userId?.state || "Unknown",
    },
    upvotes: c.upvotes.map((u: any) => u.toString()),
    parentCommentId: c.parentCommentId ? c.parentCommentId.toString() : null,
    reported: c.reported,
    isFlagged: c.isFlagged,
    createdAt: c.createdAt.toISOString(),
  }));

  // 6. Calculate Fan Confidence Scores
  const allMatchPredictions = await Prediction.find({ matchId })
    .populate("userId", "favoriteTeam")
    .lean();

  const teamASupporters = allMatchPredictions.filter((p: any) => p.userId?.favoriteTeam === match.teamA);
  const teamBSupporters = allMatchPredictions.filter((p: any) => p.userId?.favoriteTeam === match.teamB);

  const teamAPredictA = teamASupporters.filter((p: any) => p.predictedWinner === "A").length;
  const teamBPredictB = teamBSupporters.filter((p: any) => p.predictedWinner === "B").length;

  const confidenceA = teamASupporters.length > 0 ? Math.round((teamAPredictA / teamASupporters.length) * 100) : 50;
  const confidenceB = teamBSupporters.length > 0 ? Math.round((teamBPredictB / teamBSupporters.length) * 100) : 50;

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950">
      <DashboardHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-6 w-full space-y-6">
        
        {/* Back Link */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-zinc-400 hover:text-white text-xs font-bold transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Arena Schedule
        </Link>

        <div
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center border border-zinc-800 w-full aspect-[16/9] sm:aspect-[2.4/1]"
          style={
            match.thumbnail
              ? {
                  backgroundImage: `linear-gradient(rgba(9, 9, 11, 0.85), rgba(9, 9, 11, 0.95)), url(${match.thumbnail})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : {}
          }
        >
          {/* Backdrop glow if no thumbnail */}
          {!match.thumbnail && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[300px] bg-emerald-500/5 blur-[80px] pointer-events-none" />
          )}

          <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest bg-zinc-900/90 border border-zinc-850 px-3 py-1 rounded-full mb-4 z-10">
            {match.stage}
          </div>

          <div className="flex items-center justify-between w-full max-w-2xl py-4 gap-4">
            {/* Team A Billboard */}
            <div className="flex flex-col items-center text-center w-[40%] z-10">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center font-display font-black text-2xl text-zinc-350 shadow-md border border-zinc-800 overflow-hidden relative">
                {match.logoA ? (
                  <img src={match.logoA} alt={match.teamA} className="w-full h-full object-contain p-2" />
                ) : (
                  match.teamA.slice(0, 3).toUpperCase()
                )}
              </div>
              <h2 className="font-display font-black text-lg sm:text-2xl text-white mt-3 truncate w-full">
                {match.teamA}
              </h2>
              <span className="text-[10px] text-emerald-400 font-bold tracking-wider mt-1">TEAM A</span>
            </div>

            {/* Vs Badge / Scoreline */}
            <div className="flex flex-col items-center justify-center shrink-0 z-10">
              {isMatchFinished ? (
                <div className="flex flex-col items-center gap-1 bg-zinc-950/80 px-5 py-2.5 rounded-2xl border border-zinc-850">
                  <span className="font-display font-black text-3xl sm:text-4xl text-white">
                    {match.resultA} - {match.resultB}
                  </span>
                  <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest mt-1">Final Result</span>
                </div>
              ) : (
                <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-2.5 rounded-2xl shadow-lg shadow-emerald-500/20">
                  <Swords className="w-6 h-6 text-zinc-950" />
                </div>
              )}
            </div>

            {/* Team B Billboard */}
            <div className="flex flex-col items-center text-center w-[40%] z-10">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center font-display font-black text-2xl text-zinc-350 shadow-md border border-zinc-800 overflow-hidden relative">
                {match.logoB ? (
                  <img src={match.logoB} alt={match.teamB} className="w-full h-full object-contain p-2" />
                ) : (
                  match.teamB.slice(0, 3).toUpperCase()
                )}
              </div>
              <h2 className="font-display font-black text-lg sm:text-2xl text-white mt-3 truncate w-full">
                {match.teamB}
              </h2>
              <span className="text-[10px] text-indigo-400 font-bold tracking-wider mt-1">TEAM B</span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-zinc-400 text-xs z-10">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>
              Kickoff: {new Date(match.kickoffTime).toLocaleString("en-IN", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Fan Confidence Score Billboard */}
        <div className="glass p-5 rounded-2xl">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 justify-center sm:justify-start">
            <Zap className="w-4 h-4 text-amber-500" />
            Fan Confidence Rating
          </h3>
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Team A Supporters Confidence */}
            <div className="space-y-2 bg-zinc-950/40 p-4 rounded-xl border border-zinc-900">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-400">{match.teamA} Fans Confidence</span>
                <span className="text-emerald-400">{confidenceA}%</span>
              </div>
              <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${confidenceA}%` }} />
              </div>
              <span className="text-[9px] text-zinc-500 block leading-tight">
                Percentage of supporters backing their team to pull off a victory.
              </span>
            </div>

            {/* Team B Supporters Confidence */}
            <div className="space-y-2 bg-zinc-950/40 p-4 rounded-xl border border-zinc-900">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-zinc-400">{match.teamB} Fans Confidence</span>
                <span className="text-indigo-400">{confidenceB}%</span>
              </div>
              <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${confidenceB}%` }} />
              </div>
              <span className="text-[9px] text-zinc-500 block leading-tight">
                Percentage of supporters backing their team to pull off a victory.
              </span>
            </div>
          </div>
        </div>

        {/* Prediction and Poll Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Prediction form / results */}
          <div>
            {isPredictionsClosed ? (
              <div className="glass p-6 rounded-3xl h-full flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-black text-lg text-white mb-4 uppercase tracking-tight">
                    Your Forecast
                  </h3>
                  <div className="bg-zinc-900/60 p-4 rounded-2xl border border-zinc-900 text-center space-y-2">
                    {userPrediction ? (
                      <>
                        <div className="text-xs text-zinc-400">You predicted:</div>
                        <div className="font-display font-black text-2xl text-white">
                          {match.teamA} {userPrediction.scoreA} - {userPrediction.scoreB} {match.teamB}
                        </div>
                        <div className="text-[10px] text-zinc-500 uppercase font-semibold">
                          Winner: {userPrediction.predictedWinner === "draw" ? "Draw" : userPrediction.predictedWinner === "A" ? match.teamA : match.teamB}
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-zinc-500 italic py-3">No prediction submitted for this match.</p>
                    )}
                  </div>
                </div>

                {userPrediction && isMatchFinished && (
                  <div className="mt-6 border-t border-zinc-900 pt-6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-emerald-400" />
                      <span className="text-xs font-bold text-zinc-200">Points Awarded:</span>
                    </div>
                    <span className="font-display font-black text-xl text-emerald-400">
                      +{userPrediction.pointsEarned} pts
                    </span>
                  </div>
                )}
                
                <div className="mt-6 bg-zinc-950/60 p-4 rounded-xl border border-zinc-900 text-center text-xs text-zinc-550 italic">
                  Predictions closed at kickoff.
                </div>
              </div>
            ) : (
              <MatchPredictionForm
                matchId={matchId}
                teamA={match.teamA}
                teamB={match.teamB}
                initialPrediction={serializedPrediction}
              />
            )}
          </div>

          {/* Poll voting */}
          <div className="flex flex-col justify-between gap-6">
            <MatchPollVoteForm
              matchId={matchId}
              teamA={match.teamA}
              teamB={match.teamB}
              initialVote={userPollVote?.selectedOption}
              analytics={pollAnalytics}
            />

            <ShareBattle matchId={matchId} teamA={match.teamA} teamB={match.teamB} />
          </div>
        </div>

        {/* Comment Thread */}
        <MatchCommentSection
          matchId={matchId}
          currentUserId={session.user.id}
          isAdmin={session.user.role === "admin"}
          comments={formattedComments}
        />

      </main>
    </div>
  );
}
