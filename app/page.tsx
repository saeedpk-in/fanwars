import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import dbConnect from "@/lib/dbConnect";
import Match from "@/models/Match";
import { Trophy, Users, MessageSquare, TrendingUp, Flame, Swords, ArrowRight } from "lucide-react";

export const revalidate = 60; // Revalidate landing page every minute

export default async function LandingPage() {
  const session = await getServerSession(authOptions);

  let upcomingMatches: any[] = [];
  try {
    await dbConnect();
    upcomingMatches = await Match.find({ status: "scheduled" })
      .sort({ kickoffTime: 1 })
      .limit(3)
      .lean();
  } catch (error) {
    console.error("Failed to fetch matches for landing page:", error);
  }

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-zinc-950">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-emerald-500/10 via-transparent to-transparent blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-zinc-900 px-4 py-3 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 p-1.5 rounded-lg shadow-lg shadow-emerald-500/20">
            <Swords className="w-5 h-5 text-zinc-950" />
          </div>
          <span className="font-display font-black text-xl tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            FAN<span className="text-emerald-400">WARS</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
          <Link href="/leaderboards" className="hover:text-emerald-400 transition-colors">Leaderboards</Link>
          <Link href="/hot-takes" className="hover:text-emerald-400 transition-colors">Hot Takes</Link>
          <Link href="/dashboard" className="hover:text-emerald-400 transition-colors">Debate Arena</Link>
        </nav>

        <div className="flex items-center gap-3">
          {session ? (
            <Link
              href="/dashboard"
              className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold px-4 py-1.5 rounded-lg text-sm transition-all duration-300 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-zinc-300 hover:text-white text-sm font-medium px-3 py-1.5 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold px-4 py-1.5 rounded-lg text-sm transition-all duration-300 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20"
              >
                Predict Now
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col">
        <section className="px-4 py-16 sm:py-24 max-w-5xl mx-auto text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-emerald-400 text-xs font-semibold mb-6 animate-pulse">
            <Flame className="w-3.5 h-3.5" />
            FIFA World Cup 2026 Prediction Arena
          </div>

          <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-tight leading-none text-white max-w-4xl">
            PREDICT. DEBATE. <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">WIN.</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg md:text-xl text-zinc-400 max-w-2xl leading-relaxed">
            Join thousands of Indian football fans representing their states and favorite teams. Submit score predictions, participate in debates, share hot takes, and dominate the leaderboards.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-center w-full max-w-md">
            {session ? (
              <Link
                href="/dashboard"
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-zinc-950 font-bold px-8 py-3.5 rounded-xl transition-all duration-300 shadow-lg shadow-emerald-500/20 w-full sm:w-auto inline-flex items-center justify-center gap-2 group text-base"
              >
                Go to Dashboard
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-zinc-950 font-bold px-8 py-3.5 rounded-xl transition-all duration-300 shadow-lg shadow-emerald-500/20 w-full sm:w-auto inline-flex items-center justify-center gap-2 group text-base"
                >
                  Start Predicting
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/login"
                  className="glass hover:bg-zinc-900 border-zinc-800 text-zinc-200 font-semibold px-8 py-3.5 rounded-xl transition-all duration-300 w-full sm:w-auto inline-flex items-center justify-center text-base"
                >
                  Explore Debates
                </Link>
              </>
            )}
          </div>

          {/* Quick Stats Grid */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 w-full border-t border-zinc-900 pt-12">
            <div className="flex flex-col items-center">
              <span className="font-display font-black text-2xl sm:text-3xl text-emerald-400">10k+</span>
              <span className="text-xs text-zinc-500 uppercase tracking-widest mt-1">Predictions</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-display font-black text-2xl sm:text-3xl text-indigo-400">28+</span>
              <span className="text-xs text-zinc-500 uppercase tracking-widest mt-1">States Competing</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-display font-black text-2xl sm:text-3xl text-teal-400">100%</span>
              <span className="text-xs text-zinc-500 uppercase tracking-widest mt-1">AI Moderated</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-display font-black text-2xl sm:text-3xl text-amber-400">0</span>
              <span className="text-xs text-zinc-500 uppercase tracking-widest mt-1">Cost API Dependency</span>
            </div>
          </div>
        </section>

        {/* Upcoming matches sneak peek */}
        {upcomingMatches.length > 0 && (
          <section className="py-12 bg-zinc-900/30 border-y border-zinc-900 px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="font-display font-extrabold text-2xl text-center mb-8">Featured Upcoming Clashes</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {upcomingMatches.map((match: any) => (
                  <div key={match._id.toString()} className="glass hover-glow p-5 rounded-2xl relative card-stadium flex flex-col justify-between">
                    <div className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-3">
                      {match.stage} • {new Date(match.kickoffTime).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <div className="flex flex-col items-center gap-1.5 w-[40%]">
                        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-display font-black text-sm text-zinc-300">
                          {match.teamA.slice(0, 3).toUpperCase()}
                        </div>
                        <span className="text-sm font-semibold text-center truncate w-full">{match.teamA}</span>
                      </div>
                      <span className="text-xs font-bold text-zinc-600 uppercase">VS</span>
                      <div className="flex flex-col items-center gap-1.5 w-[40%]">
                        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-display font-black text-sm text-zinc-300">
                          {match.teamB.slice(0, 3).toUpperCase()}
                        </div>
                        <span className="text-sm font-semibold text-center truncate w-full">{match.teamB}</span>
                      </div>
                    </div>
                    <Link
                      href={session ? `/matches/${match._id.toString()}` : "/login"}
                      className="mt-4 w-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800/80 text-zinc-300 hover:text-white transition-all text-xs font-bold py-2 rounded-lg text-center"
                    >
                      Predict Now
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Feature Highlights */}
        <section className="px-4 py-16 max-w-5xl mx-auto w-full">
          <h2 className="font-display font-extrabold text-3xl text-center text-white mb-12">The Ultimate Fan Arena</h2>
          <div className="grid sm:grid-cols-2 gap-8">
            <div className="glass p-6 rounded-2xl relative flex gap-4">
              <div className="bg-emerald-500/10 text-emerald-400 p-3 rounded-xl h-fit border border-emerald-500/20">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-white">Match Predictions</h3>
                <p className="mt-2 text-sm text-zinc-400">
                  Forecast match outcomes and exact scores. Score +5 points for predicting the winner, and an additional +15 points for hitting the exact score line.
                </p>
              </div>
            </div>

            <div className="glass p-6 rounded-2xl relative flex gap-4">
              <div className="bg-indigo-500/10 text-indigo-400 p-3 rounded-xl h-fit border border-indigo-500/20">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-white">Debate Arena</h3>
                <p className="mt-2 text-sm text-zinc-400">
                  Every match features a dedicated battleground for fan commentary. Upvote smart opinions, reply to rivals, and engage in high-intensity debates.
                </p>
              </div>
            </div>

            <div className="glass p-6 rounded-2xl relative flex gap-4">
              <div className="bg-amber-500/10 text-amber-400 p-3 rounded-xl h-fit border border-amber-500/20">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-white">State Rivalries</h3>
                <p className="mt-2 text-sm text-zinc-400">
                  Kerala vs West Bengal? Goa vs Maharashtra? Follow state-wise leaderboards to determine which region has the smartest football analysts in India.
                </p>
              </div>
            </div>

            <div className="glass p-6 rounded-2xl relative flex gap-4">
              <div className="bg-teal-500/10 text-teal-400 p-3 rounded-xl h-fit border border-teal-500/20">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-white">Fanbase Accuracy</h3>
                <p className="mt-2 text-sm text-zinc-400">
                  Aggregated team leaderboard. Track whether Argentina, Brazil, or Portugal fans make the most accurate tournament predictions on average.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950/80 px-4 py-8 text-center text-xs text-zinc-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>© {new Date().getFullYear()} FanWars. Predict. Debate. Win. Built for FIFA World Cup 2026.</div>
          <div className="flex gap-4">
            <Link href="/login" className="hover:underline">Sign In</Link>
            <Link href="/register" className="hover:underline">Register</Link>
            <Link href="/leaderboards" className="hover:underline">Rankings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
