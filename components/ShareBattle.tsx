"use client";

import React, { useState } from "react";
import { Share2, Link as LinkIcon, CheckCircle2 } from "lucide-react";

interface ShareBattleProps {
  matchId: string;
  teamA: string;
  teamB: string;
}

export default function ShareBattle({ matchId, teamA, teamB }: ShareBattleProps) {
  const [copied, setCopied] = useState(false);

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/matches/${matchId}`;
    }
    return "";
  };

  const getShareText = () => {
    return `Predict and debate with me on FanWars! 🏆 Who wins the World Cup clash: ${teamA} vs ${teamB}? Submit your score forecast here:`;
  };

  const shareOnWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(getShareText() + " " + getShareUrl())}`;
    window.open(url, "_blank");
  };

  const shareOnTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareText())}&url=${encodeURIComponent(getShareUrl())}`;
    window.open(url, "_blank");
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(getShareUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "FanWars Prediction Battle",
          text: getShareText(),
          url: getShareUrl(),
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <div className="bg-zinc-900/40 border border-zinc-900 p-5 rounded-2xl">
      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
        <Share2 className="w-4 h-4 text-emerald-400" />
        Challenge Your Friends
      </h4>
      <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
        Share this match battle arena. Rival fans can predict, vote in the state polls, and debate in the thread.
      </p>
      
      <div className="flex flex-wrap gap-2.5">
        <button
          onClick={shareOnWhatsApp}
          className="flex items-center gap-2 bg-[#25d366]/10 border border-[#25d366]/30 hover:bg-[#25d366]/20 text-[#25d366] text-xs font-bold px-3.5 py-2 rounded-xl transition-all"
        >
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.498 1.45 5.419 1.451 5.428 0 9.845-4.417 9.849-9.848.002-2.63-1.02-5.101-2.871-6.955C17.192 1.91 14.717.887 12.01.887c-5.43 0-9.851 4.416-9.855 9.848-.001 2.057.537 4.07 1.559 5.869l-.978 3.57 3.659-.959zM18.667 15.34c-.29-.145-1.722-.85-1.989-.947-.267-.097-.461-.145-.655.145-.194.29-.752.947-.922 1.14-.17.194-.34.218-.63.073-.29-.145-1.223-.45-2.33-1.439-.86-.767-1.442-1.716-1.61-2.007-.17-.29-.018-.447.127-.592.13-.13.29-.34.436-.509.145-.17.194-.29.29-.485.097-.194.049-.364-.024-.509-.073-.145-.655-1.577-.898-2.16-.237-.569-.478-.491-.655-.5-.17-.008-.364-.01-.558-.01-.194 0-.509.073-.776.364-.267.29-1.02 1.02-1.02 2.487 0 1.467 1.068 2.887 1.214 3.08.145.194 2.102 3.21 5.093 4.502.71.307 1.265.49 1.696.628.714.227 1.365.195 1.88.118.574-.085 1.722-.704 1.965-1.383.243-.679.243-1.263.17-1.383-.074-.12-.267-.218-.557-.364z"/>
          </svg>
          WhatsApp
        </button>

        <button
          onClick={shareOnTwitter}
          className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 hover:bg-zinc-750 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all"
        >
          <svg className="w-3 h-3 fill-current text-zinc-200" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
          X / Twitter
        </button>

        <button
          onClick={copyToClipboard}
          className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 hover:bg-zinc-750 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all"
        >
          {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <LinkIcon className="w-4 h-4 text-zinc-400" />}
          {copied ? "Copied!" : "Copy Link"}
        </button>

        {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
          <button
            onClick={triggerNativeShare}
            className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 text-xs font-bold px-3.5 py-2 rounded-xl transition-all"
          >
            <Share2 className="w-4 h-4" />
            Share Arena
          </button>
        )}
      </div>
    </div>
  );
}
