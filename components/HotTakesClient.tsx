"use client";

import React, { useState } from "react";
import { submitHotTake, voteHotTake } from "@/actions/hotTakeActions";
import { Flame, Check, AlertTriangle, ThumbsUp, ThumbsDown, Loader2 } from "lucide-react";

interface TakeType {
  _id: string;
  content: string;
  agreeVotes: string[];
  disagreeVotes: string[];
  status: "active" | "correct" | "wrong";
  authorId: {
    _id: string;
    username: string;
    favoriteTeam: string;
  };
  createdAt: string;
}

interface HotTakesClientProps {
  initialTakes: TakeType[];
  currentUserId: string;
}

export default function HotTakesClient({ initialTakes, currentUserId }: HotTakesClientProps) {
  const [newTakeText, setNewTakeText] = useState("");
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [loadingVoteId, setLoadingVoteId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTakeText.trim()) return;

    setLoadingSubmit(true);
    setError("");
    setSuccess(false);

    try {
      const res = await submitHotTake({ content: newTakeText });
      if (res.success) {
        setNewTakeText("");
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(res.error || "Failed to submit hot take");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoadingSubmit(false);
    }
  };

  const handleVote = async (takeId: string, type: "agree" | "disagree") => {
    setLoadingVoteId(takeId);
    try {
      const res = await voteHotTake(takeId, type);
      if (!res.success) {
        alert(res.error || "Failed to record vote");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingVoteId(null);
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-8">
      {/* Submission Card */}
      <div className="glass p-6 rounded-3xl h-fit space-y-6">
        <h3 className="font-display font-black text-lg text-white uppercase tracking-tight flex items-center gap-2">
          <Flame className="w-5 h-5 text-amber-500" />
          Spark a Hot Take
        </h3>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-2 px-3 rounded-xl">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs py-2 px-3 rounded-xl">
            Hot take submitted to the debate wall!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs text-zinc-400 leading-relaxed">
            Submit a bold prediction or controversial take. Other fans will vote agree or disagree.
          </p>
          <textarea
            required
            rows={3}
            value={newTakeText}
            onChange={(e) => setNewTakeText(e.target.value)}
            placeholder="e.g. France will choke in the group stages, Mbappe to score zero goals."
            className="w-full bg-zinc-900 border border-zinc-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition-all resize-none"
            maxLength={120}
          />
          <div className="text-[10px] text-zinc-550 text-right">
            {120 - newTakeText.length} characters remaining
          </div>
          <button
            type="submit"
            disabled={loadingSubmit}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-zinc-950 font-extrabold py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2"
          >
            {loadingSubmit ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Publishing...
              </>
            ) : (
              "Publish Take"
            )}
          </button>
        </form>
      </div>

      {/* Feed Area */}
      <div className="md:col-span-2 space-y-6">
        <h3 className="font-display font-extrabold text-xl text-white">Live Debate Wall</h3>
        {initialTakes.length > 0 ? (
          <div className="space-y-4">
            {initialTakes.map((take) => {
              const agrees = take.agreeVotes.length;
              const disagrees = take.disagreeVotes.length;
              const totalVotes = agrees + disagrees;
              const agreePct = totalVotes > 0 ? Math.round((agrees / totalVotes) * 100) : 50;

              const isUserAgreed = take.agreeVotes.includes(currentUserId);
              const isUserDisagreed = take.disagreeVotes.includes(currentUserId);

              return (
                <div
                  key={take._id}
                  className={`glass p-5 rounded-3xl relative overflow-hidden card-stadium flex flex-col justify-between ${
                    take.status === "correct" 
                      ? "border-emerald-500/20 bg-emerald-500/[0.01]" 
                      : take.status === "wrong" 
                      ? "border-red-500/20 bg-red-500/[0.01]" 
                      : ""
                  }`}
                >
                  <div className="flex justify-between items-start mb-2.5 flex-wrap gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-zinc-200">@{take.authorId.username}</span>
                      <span className="bg-zinc-850 text-zinc-400 px-2 py-0.5 rounded text-[9px] font-semibold">
                        {take.authorId.favoriteTeam} Fan
                      </span>
                    </div>

                    {/* Resolution Status badge */}
                    {take.status === "correct" ? (
                      <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                        <Check className="w-3.5 h-3.5" /> Correct
                      </span>
                    ) : take.status === "wrong" ? (
                      <span className="inline-flex items-center gap-1 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                        <AlertTriangle className="w-3.5 h-3.5" /> Debunked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-zinc-900 border border-zinc-850 text-zinc-400 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                        Active
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-zinc-200 leading-snug">{take.content}</p>

                  {/* Voting progress indicators */}
                  <div className="mt-6 space-y-2">
                    <div className="flex justify-between text-[10px] text-zinc-550 font-bold uppercase tracking-wider">
                      <span>Agree: {agrees}</span>
                      <span>Disagree: {disagrees}</span>
                    </div>
                    <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden flex border border-zinc-900">
                      <div className="bg-emerald-500 h-full rounded-l-full transition-all duration-300" style={{ width: `${agreePct}%` }} />
                      <div className="bg-red-500 h-full flex-1 rounded-r-full" />
                    </div>
                  </div>

                  {/* Voting triggers (if active) */}
                  {take.status === "active" && (
                    <div className="mt-4 flex gap-3 border-t border-zinc-900/60 pt-4 text-xs font-bold">
                      <button
                        onClick={() => handleVote(take._id, "agree")}
                        disabled={loadingVoteId === take._id}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border transition-all ${
                          isUserAgreed
                            ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                            : "bg-zinc-900/30 border-zinc-850 text-zinc-400 hover:text-zinc-250 hover:bg-zinc-900"
                        }`}
                      >
                        <ThumbsUp className="w-4 h-4" />
                        Agree
                      </button>
                      <button
                        onClick={() => handleVote(take._id, "disagree")}
                        disabled={loadingVoteId === take._id}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border transition-all ${
                          isUserDisagreed
                            ? "bg-red-500/10 border-red-500/40 text-red-400"
                            : "bg-zinc-900/30 border-zinc-850 text-zinc-400 hover:text-zinc-250 hover:bg-zinc-900"
                        }`}
                      >
                        <ThumbsDown className="w-4 h-4" />
                        Disagree
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-sm text-zinc-550 italic text-center py-12 bg-zinc-900/10 border border-zinc-900 border-dashed rounded-3xl">
            No hot takes posted yet. Be the first to spark controversy!
          </div>
        )}
      </div>
    </div>
  );
}
