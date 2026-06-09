"use client";

import React, { useState } from "react";
import { submitPollVote } from "@/actions/pollActions";
import { Loader2, BarChart2, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";

interface MatchPollVoteFormProps {
  matchId: string;
  teamA: string;
  teamB: string;
  initialVote?: "A" | "B" | "draw" | null;
  analytics: {
    national: { A: number; B: number; draw: number; total: number };
    states: Array<{ state: string; A: number; B: number; draw: number; total: number }>;
  };
}

export default function MatchPollVoteForm({
  matchId,
  teamA,
  teamB,
  initialVote,
  analytics,
}: MatchPollVoteFormProps) {
  const [selected, setSelected] = useState<"A" | "B" | "draw" | null>(initialVote || null);
  const [loading, setLoading] = useState(false);
  const [showStates, setShowStates] = useState(false);
  const [error, setError] = useState("");

  const handleVote = async (option: "A" | "B" | "draw") => {
    setLoading(true);
    setError("");

    try {
      const res = await submitPollVote({ matchId, selectedOption: option });
      if (res.success) {
        setSelected(option);
      } else {
        setError(res.error || "Failed to register vote");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const { national } = analytics;

  return (
    <div className="glass p-6 rounded-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-black text-lg text-white uppercase tracking-tight">
          Fan Poll
        </h3>
        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800">
          {national.total} Votes
        </span>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-2 px-3 rounded-xl">
          {error}
        </div>
      )}

      {selected ? (
        // Results Mode
        <div className="space-y-4">
          <div className="space-y-3">
            {/* Team A Option */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-zinc-300">
                <span className="flex items-center gap-1.5">
                  {selected === "A" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  {teamA}
                </span>
                <span>{national.A}%</span>
              </div>
              <div className="w-full bg-zinc-900/60 h-2.5 rounded-full overflow-hidden border border-zinc-900">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${national.A}%` }}
                />
              </div>
            </div>

            {/* Draw Option */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-zinc-300">
                <span className="flex items-center gap-1.5">
                  {selected === "draw" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  Draw
                </span>
                <span>{national.draw}%</span>
              </div>
              <div className="w-full bg-zinc-900/60 h-2.5 rounded-full overflow-hidden border border-zinc-900">
                <div
                  className="bg-zinc-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${national.draw}%` }}
                />
              </div>
            </div>

            {/* Team B Option */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-zinc-300">
                <span className="flex items-center gap-1.5">
                  {selected === "B" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  {teamB}
                </span>
                <span>{national.B}%</span>
              </div>
              <div className="w-full bg-zinc-900/60 h-2.5 rounded-full overflow-hidden border border-zinc-900">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${national.B}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <div className="flex justify-between text-[10px] text-zinc-500">
              <span>You voted: {selected === "A" ? teamA : selected === "B" ? teamB : "Draw"}</span>
              <button
                onClick={() => setSelected(null)}
                className="text-emerald-400 hover:underline font-bold"
              >
                Change Vote
              </button>
            </div>

            {/* State breakdown button */}
            {analytics.states.length > 0 && (
              <button
                onClick={() => setShowStates(!showStates)}
                className="w-full border border-zinc-850 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-all text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 mt-2"
              >
                <BarChart2 className="w-4 h-4 text-emerald-400" />
                {showStates ? "Hide State Breakdown" : "Show State Breakdown"}
                {showStates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            )}

            {/* State analytics Grid */}
            {showStates && analytics.states.length > 0 && (
              <div className="mt-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-900 space-y-3">
                <div className="grid grid-cols-4 text-[9px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-2 mb-1">
                  <span>State</span>
                  <span className="text-center">{teamA.slice(0, 3)}</span>
                  <span className="text-center">Draw</span>
                  <span className="text-center">{teamB.slice(0, 3)}</span>
                </div>
                {analytics.states.map((st) => (
                  <div key={st.state} className="grid grid-cols-4 text-xs font-semibold text-zinc-300">
                    <span className="truncate">{st.state}</span>
                    <span className="text-center text-emerald-400 font-bold">{st.A}%</span>
                    <span className="text-center text-zinc-500">{st.draw}%</span>
                    <span className="text-center text-indigo-400 font-bold">{st.B}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        // Selection/Voting Mode
        <div className="space-y-3">
          <p className="text-xs text-zinc-400">Who do you back to win? Vote to view state and national metrics.</p>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => handleVote("A")}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl font-bold bg-zinc-900 border border-zinc-850 hover:border-emerald-500/50 text-zinc-300 hover:text-white transition-all text-xs text-left flex items-center justify-between"
            >
              <span>{teamA}</span>
              {loading && <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />}
            </button>
            <button
              onClick={() => handleVote("draw")}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl font-bold bg-zinc-900 border border-zinc-850 hover:border-emerald-500/50 text-zinc-300 hover:text-white transition-all text-xs text-left flex items-center justify-between"
            >
              <span>Draw</span>
              {loading && <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />}
            </button>
            <button
              onClick={() => handleVote("B")}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl font-bold bg-zinc-900 border border-zinc-850 hover:border-emerald-500/50 text-zinc-300 hover:text-white transition-all text-xs text-left flex items-center justify-between"
            >
              <span>{teamB}</span>
              {loading && <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
