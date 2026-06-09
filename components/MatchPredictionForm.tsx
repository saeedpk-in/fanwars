"use client";

import React, { useState } from "react";
import { submitPrediction } from "@/actions/predictionActions";
import { Loader2, Check } from "lucide-react";

interface MatchPredictionFormProps {
  matchId: string;
  teamA: string;
  teamB: string;
  initialPrediction?: {
    predictedWinner: "A" | "B" | "draw";
    scoreA: number;
    scoreB: number;
  } | null;
}

export default function MatchPredictionForm({
  matchId,
  teamA,
  teamB,
  initialPrediction,
}: MatchPredictionFormProps) {
  const [scoreA, setScoreA] = useState<number>(initialPrediction ? initialPrediction.scoreA : 0);
  const [scoreB, setScoreB] = useState<number>(initialPrediction ? initialPrediction.scoreB : 0);
  const [winner, setWinner] = useState<"A" | "B" | "draw">(initialPrediction ? initialPrediction.predictedWinner : "draw");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const res = await submitPrediction({
        matchId,
        predictedWinner: winner,
        scoreA,
        scoreB,
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(res.error || "Failed to submit prediction");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const incrementScore = (team: "A" | "B") => {
    if (team === "A") setScoreA((s) => s + 1);
    else setScoreB((s) => s + 1);
  };

  const decrementScore = (team: "A" | "B") => {
    if (team === "A") setScoreA((s) => Math.max(0, s - 1));
    else setScoreB((s) => Math.max(0, s - 1));
  };

  return (
    <div className="glass p-6 rounded-3xl relative overflow-hidden">
      {/* Pitch background lines overlay */}
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      <h3 className="font-display font-black text-lg text-white mb-6 uppercase tracking-tight text-center sm:text-left">
        Submit Your Forecast
      </h3>

      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-2.5 px-4 rounded-xl font-medium">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs py-2.5 px-4 rounded-xl font-medium flex items-center gap-2">
          <Check className="w-4 h-4" />
          Prediction submitted successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Counter selector style for scores */}
        <div className="flex items-center justify-around bg-zinc-950/60 p-4 rounded-2xl border border-zinc-900">
          {/* Team A Score */}
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold text-zinc-400 truncate max-w-[120px]">{teamA}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => decrementScore("A")}
                className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-750 flex items-center justify-center font-bold text-zinc-400 text-sm hover:text-white"
              >
                -
              </button>
              <span className="font-display font-black text-2xl w-8 text-center text-white">{scoreA}</span>
              <button
                type="button"
                onClick={() => incrementScore("A")}
                className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-750 flex items-center justify-center font-bold text-zinc-400 text-sm hover:text-white"
              >
                +
              </button>
            </div>
          </div>

          <span className="font-display font-black text-zinc-700 text-xl">:</span>

          {/* Team B Score */}
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold text-zinc-400 truncate max-w-[120px]">{teamB}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => decrementScore("B")}
                className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-750 flex items-center justify-center font-bold text-zinc-400 text-sm hover:text-white"
              >
                -
              </button>
              <span className="font-display font-black text-2xl w-8 text-center text-white">{scoreB}</span>
              <button
                type="button"
                onClick={() => incrementScore("B")}
                className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-750 flex items-center justify-center font-bold text-zinc-400 text-sm hover:text-white"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Winner Selector */}
        <div>
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3">
            Predicted Winner
          </label>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              type="button"
              onClick={() => setWinner("A")}
              className={`py-3 px-2.5 rounded-xl font-bold border transition-all text-center ${
                winner === "A"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/40"
                  : "bg-zinc-900/40 border-zinc-850 hover:bg-zinc-900 hover:text-zinc-200 text-zinc-400"
              }`}
            >
              {teamA}
            </button>
            <button
              type="button"
              onClick={() => setWinner("draw")}
              className={`py-3 px-2.5 rounded-xl font-bold border transition-all text-center ${
                winner === "draw"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/40"
                  : "bg-zinc-900/40 border-zinc-850 hover:bg-zinc-900 hover:text-zinc-200 text-zinc-400"
              }`}
            >
              Draw
            </button>
            <button
              type="button"
              onClick={() => setWinner("B")}
              className={`py-3 px-2.5 rounded-xl font-bold border transition-all text-center ${
                winner === "B"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/40"
                  : "bg-zinc-900/40 border-zinc-850 hover:bg-zinc-900 hover:text-zinc-200 text-zinc-400"
              }`}
            >
              {teamB}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-zinc-950 font-extrabold py-3.5 rounded-xl transition-all duration-200 text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Locking Prediction...
            </>
          ) : (
            "Lock Prediction"
          )}
        </button>
      </form>
    </div>
  );
}
