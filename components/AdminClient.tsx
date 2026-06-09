"use client";

import React, { useState } from "react";
import { createMatch, updateMatchResult, moderateComment, resolveHotTake, uploadMatchAsset } from "@/actions/adminActions";
import { Calendar, Swords, ShieldAlert, AlertTriangle, Check, Trash2, Loader2 } from "lucide-react";
import DateTimePicker from "@/components/DateTimePicker";

interface MatchType {
  _id: string;
  teamA: string;
  teamB: string;
  kickoffTime: string;
  status: "scheduled" | "finished";
  resultA: number | null;
  resultB: number | null;
  stage: string;
}

interface CommentType {
  _id: string;
  content: string;
  userId: { username: string };
  reported: boolean;
  isFlagged: boolean;
}

interface TakeType {
  _id: string;
  content: string;
  authorId: { username: string };
  status: "active" | "correct" | "wrong";
}

interface AdminClientProps {
  matches: MatchType[];
  flaggedComments: CommentType[];
  activeTakes: TakeType[];
}

export default function AdminClient({ matches, flaggedComments, activeTakes }: AdminClientProps) {
  const [activeTab, setActiveTab] = useState<"matches" | "comments" | "takes">("matches");

  // Create match form states
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");
  const [kickoffTime, setKickoffTime] = useState("");
  const [stage, setStage] = useState("Group Stage");
  const [logoA, setLogoA] = useState("");
  const [logoB, setLogoB] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [msgCreate, setMsgCreate] = useState("");

  // Asset upload modes and uploading loading states
  const [logoAMode, setLogoAMode] = useState<"url" | "upload">("url");
  const [logoBMode, setLogoBMode] = useState<"url" | "upload">("url");
  const [thumbnailMode, setThumbnailMode] = useState<"url" | "upload">("url");

  const [uploadingLogoA, setUploadingLogoA] = useState(false);
  const [uploadingLogoB, setUploadingLogoB] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: "logoA" | "logoB" | "thumbnail") => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (target === "logoA") setUploadingLogoA(true);
    else if (target === "logoB") setUploadingLogoB(true);
    else setUploadingThumbnail(true);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        const type = target === "thumbnail" ? "thumbnail" : "logo";
        
        const res = await uploadMatchAsset(base64, type);
        if (res.success && res.imageUrl) {
          if (target === "logoA") setLogoA(res.imageUrl);
          else if (target === "logoB") setLogoB(res.imageUrl);
          else setThumbnail(res.imageUrl);
        } else {
          alert(res.error || "Failed to upload file");
        }
        
        if (target === "logoA") setUploadingLogoA(false);
        else if (target === "logoB") setUploadingLogoB(false);
        else setUploadingThumbnail(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      alert("Error reading file");
      if (target === "logoA") setUploadingLogoA(false);
      else if (target === "logoB") setUploadingLogoB(false);
      else setUploadingThumbnail(false);
    }
  };

  // Match result submission states
  const [resultsData, setResultsData] = useState<Record<string, { a: number; b: number }>>({});
  const [loadingResultId, setLoadingResultId] = useState<string | null>(null);

  // Moderation loading states
  const [loadingModId, setLoadingModId] = useState<string | null>(null);

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingCreate(true);
    setMsgCreate("");

    try {
      const res = await createMatch({ teamA, teamB, kickoffTime, stage, logoA, logoB, thumbnail });
      if (res.success) {
        setTeamA("");
        setTeamB("");
        setKickoffTime("");
        setLogoA("");
        setLogoB("");
        setThumbnail("");
        setMsgCreate("Match created successfully!");
      } else {
        setMsgCreate(`Error: ${res.error}`);
      }
    } catch (err) {
      setMsgCreate("Failed to create match");
    } finally {
      setLoadingCreate(false);
    }
  };

  const handleResultSubmit = async (matchId: string) => {
    const scores = resultsData[matchId];
    if (!scores || scores.a === undefined || scores.b === undefined) {
      alert("Please enter scores for both teams");
      return;
    }

    setLoadingResultId(matchId);
    try {
      const res = await updateMatchResult(matchId, scores.a, scores.b);
      if (res.success) {
        alert("Match scores locked and points distributed!");
      } else {
        alert(`Error: ${res.error}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingResultId(null);
    }
  };

  const handleModerateComment = async (commentId: string, action: "approve" | "delete") => {
    setLoadingModId(commentId);
    try {
      const res = await moderateComment(commentId, action);
      if (res.success) {
        alert(`Comment ${action === "approve" ? "approved" : "deleted"} successfully`);
      } else {
        alert(`Error: ${res.error}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingModId(null);
    }
  };

  const handleResolveHotTake = async (takeId: string, resolution: "correct" | "wrong") => {
    setLoadingModId(takeId);
    try {
      const res = await resolveHotTake(takeId, resolution);
      if (res.success) {
        alert(`Hot take marked as ${resolution} and points awarded!`);
      } else {
        alert(`Error: ${res.error}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingModId(null);
    }
  };

  return (
    <div className="grid md:grid-cols-4 gap-8">
      {/* Sidebar Navigation */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => setActiveTab("matches")}
          className={`px-4 py-3.5 rounded-2xl font-bold text-sm text-left transition-all border ${
            activeTab === "matches"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500/10 shadow-lg shadow-emerald-500/10"
              : "bg-zinc-900/30 border-zinc-900 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Match Management
        </button>
        <button
          onClick={() => setActiveTab("comments")}
          className={`px-4 py-3.5 rounded-2xl font-bold text-sm text-left transition-all border flex items-center justify-between ${
            activeTab === "comments"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500/10 shadow-lg shadow-emerald-500/10"
              : "bg-zinc-900/30 border-zinc-900 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <span>Comment Moderation</span>
          {flaggedComments.length > 0 && (
            <span className="bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
              {flaggedComments.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("takes")}
          className={`px-4 py-3.5 rounded-2xl font-bold text-sm text-left transition-all border flex items-center justify-between ${
            activeTab === "takes"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500/10 shadow-lg shadow-emerald-500/10"
              : "bg-zinc-900/30 border-zinc-900 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <span>Hot Takes Settlement</span>
          {activeTakes.length > 0 && (
            <span className="bg-amber-500 text-zinc-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
              {activeTakes.length}
            </span>
          )}
        </button>
      </div>

      {/* Main Panel Content */}
      <div className="md:col-span-3 space-y-6">
        
        {/* Tab 1: Match Management */}
        {activeTab === "matches" && (
          <div className="space-y-6">
            {/* Create Match Form */}
            <div className="glass p-6 rounded-3xl space-y-4">
              <h3 className="font-display font-extrabold text-base text-white flex items-center gap-1.5">
                <Calendar className="w-5 h-5 text-emerald-400" />
                Schedule New Match
              </h3>

              {msgCreate && (
                <div className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs py-2 px-3 rounded-xl">
                  {msgCreate}
                </div>
              )}

              <form onSubmit={handleCreateMatch} className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Team A Name</label>
                  <input
                    type="text"
                    required
                    value={teamA}
                    onChange={(e) => setTeamA(e.target.value)}
                    placeholder="e.g. Argentina"
                    className="w-full bg-zinc-900/60 border border-zinc-850 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Team B Name</label>
                  <input
                    type="text"
                    required
                    value={teamB}
                    onChange={(e) => setTeamB(e.target.value)}
                    placeholder="e.g. Brazil"
                    className="w-full bg-zinc-900/60 border border-zinc-850 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Kickoff Date/Time</label>
                  <DateTimePicker
                    value={kickoffTime}
                    onChange={(val) => setKickoffTime(val)}
                    required
                    placeholder="Select kickoff date & time"
                  />
                </div>
                 <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Tournament Stage</label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full bg-zinc-900/60 border border-zinc-850 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                  >
                    <option value="Group Stage">Group Stage</option>
                    <option value="Round of 16">Round of 16</option>
                    <option value="Quarter-Finals">Quarter-Finals</option>
                    <option value="Semi-Finals">Semi-Finals</option>
                    <option value="Final">Final</option>
                  </select>
                </div>

                <div className="sm:col-span-2 border-t border-zinc-900 pt-4 mt-2">
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">Match Assets (Logos & Thumbnails)</h4>
                  <p className="text-[10px] text-zinc-500 italic">Optional. Enter custom URLs or click templates below to prefill.</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Team A Logo</label>
                    <div className="flex gap-1 bg-zinc-950 p-0.5 rounded-lg border border-zinc-850 text-[9px] font-extrabold">
                      <button
                        type="button"
                        onClick={() => setLogoAMode("url")}
                        className={`px-2 py-0.5 rounded-md transition-colors ${logoAMode === "url" ? "bg-zinc-850 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                      >
                        URL / Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => setLogoAMode("upload")}
                        className={`px-2 py-0.5 rounded-md transition-colors ${logoAMode === "upload" ? "bg-zinc-850 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                      >
                        Upload
                      </button>
                    </div>
                  </div>

                  {logoAMode === "url" ? (
                    <>
                      <input
                        type="text"
                        value={logoA}
                        onChange={(e) => setLogoA(e.target.value)}
                        placeholder="e.g. /logos/argentina.png"
                        className="w-full bg-zinc-900/60 border border-zinc-850 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                      />
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {["Argentina", "Brazil", "Portugal", "Germany", "France", "England", "Spain", "Italy"].map(team => (
                          <button
                            key={team}
                            type="button"
                            onClick={() => setLogoA(`/logos/${team.toLowerCase()}.png`)}
                            className="text-[9px] font-bold bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white px-2 py-0.5 rounded border border-zinc-850"
                          >
                            {team}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-3 bg-zinc-900/40 border border-zinc-850 p-2 rounded-xl">
                      <label className="flex-1 flex items-center justify-center border border-dashed border-zinc-800 hover:border-emerald-500/50 rounded-lg p-2.5 cursor-pointer transition-colors bg-zinc-950/20">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleAssetUpload(e, "logoA")}
                        />
                        {uploadingLogoA ? (
                          <span className="text-[10px] text-zinc-400 font-bold flex items-center gap-1.5">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                            Uploading...
                          </span>
                        ) : (
                          <span className="text-[10px] text-zinc-400 font-bold">Choose Image File</span>
                        )}
                      </label>
                      {logoA && (
                        <div className="w-10 h-10 border border-zinc-800 rounded-lg overflow-hidden shrink-0 bg-zinc-950 flex items-center justify-center p-1">
                          <img src={logoA} alt="Preview A" className="w-full h-full object-contain" />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Team B Logo</label>
                    <div className="flex gap-1 bg-zinc-950 p-0.5 rounded-lg border border-zinc-850 text-[9px] font-extrabold">
                      <button
                        type="button"
                        onClick={() => setLogoBMode("url")}
                        className={`px-2 py-0.5 rounded-md transition-colors ${logoBMode === "url" ? "bg-zinc-850 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                      >
                        URL / Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => setLogoBMode("upload")}
                        className={`px-2 py-0.5 rounded-md transition-colors ${logoBMode === "upload" ? "bg-zinc-850 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                      >
                        Upload
                      </button>
                    </div>
                  </div>

                  {logoBMode === "url" ? (
                    <>
                      <input
                        type="text"
                        value={logoB}
                        onChange={(e) => setLogoB(e.target.value)}
                        placeholder="e.g. /logos/brazil.png"
                        className="w-full bg-zinc-900/60 border border-zinc-850 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                      />
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {["Argentina", "Brazil", "Portugal", "Germany", "France", "England", "Spain", "Italy"].map(team => (
                          <button
                            key={team}
                            type="button"
                            onClick={() => setLogoB(`/logos/${team.toLowerCase()}.png`)}
                            className="text-[9px] font-bold bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white px-2 py-0.5 rounded border border-zinc-850"
                          >
                            {team}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-3 bg-zinc-900/40 border border-zinc-850 p-2 rounded-xl">
                      <label className="flex-1 flex items-center justify-center border border-dashed border-zinc-800 hover:border-emerald-500/50 rounded-lg p-2.5 cursor-pointer transition-colors bg-zinc-950/20">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleAssetUpload(e, "logoB")}
                        />
                        {uploadingLogoB ? (
                          <span className="text-[10px] text-zinc-400 font-bold flex items-center gap-1.5">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                            Uploading...
                          </span>
                        ) : (
                          <span className="text-[10px] text-zinc-400 font-bold">Choose Image File</span>
                        )}
                      </label>
                      {logoB && (
                        <div className="w-10 h-10 border border-zinc-800 rounded-lg overflow-hidden shrink-0 bg-zinc-950 flex items-center justify-center p-1">
                          <img src={logoB} alt="Preview B" className="w-full h-full object-contain" />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Match Thumbnail</label>
                    <div className="flex gap-1 bg-zinc-950 p-0.5 rounded-lg border border-zinc-850 text-[9px] font-extrabold">
                      <button
                        type="button"
                        onClick={() => setThumbnailMode("url")}
                        className={`px-2 py-0.5 rounded-md transition-colors ${thumbnailMode === "url" ? "bg-zinc-850 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                      >
                        URL / Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => setThumbnailMode("upload")}
                        className={`px-2 py-0.5 rounded-md transition-colors ${thumbnailMode === "upload" ? "bg-zinc-850 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                      >
                        Upload
                      </button>
                    </div>
                  </div>

                  {thumbnailMode === "url" ? (
                    <>
                      <input
                        type="text"
                        value={thumbnail}
                        onChange={(e) => setThumbnail(e.target.value)}
                        placeholder="e.g. /matches/arg_br.png"
                        className="w-full bg-zinc-900/60 border border-zinc-850 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                      />
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {[
                          { name: "Stadium Backdrop", url: "/matches/stadium.png" },
                          { name: "Arg vs Br", url: "/matches/arg_br.png" },
                          { name: "Por vs Ger", url: "/matches/por_ger.png" },
                          { name: "Fra vs Eng", url: "/matches/fra_eng.png" }
                        ].map(item => (
                          <button
                            key={item.name}
                            type="button"
                            onClick={() => setThumbnail(item.url)}
                            className="text-[9px] font-bold bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white px-2.5 py-0.5 rounded border border-zinc-850"
                          >
                            {item.name}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-3 bg-zinc-900/40 border border-zinc-850 p-2 rounded-xl">
                      <label className="flex-1 flex items-center justify-center border border-dashed border-zinc-800 hover:border-emerald-500/50 rounded-lg p-2.5 cursor-pointer transition-colors bg-zinc-950/20">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleAssetUpload(e, "thumbnail")}
                        />
                        {uploadingThumbnail ? (
                          <span className="text-[10px] text-zinc-400 font-bold flex items-center gap-1.5">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                            Uploading...
                          </span>
                        ) : (
                          <span className="text-[10px] text-zinc-400 font-bold">Choose Image File</span>
                        )}
                      </label>
                      {thumbnail && (
                        <div className="w-16 h-10 border border-zinc-850 rounded-lg overflow-hidden shrink-0 bg-zinc-950 flex items-center justify-center p-1">
                          <img src={thumbnail} alt="Preview Thumbnail" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={loadingCreate}
                  className="sm:col-span-2 w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-zinc-950 font-bold py-3 rounded-xl transition-all text-xs"
                >
                  {loadingCreate ? "Creating..." : "Schedule Match"}
                </button>
              </form>
            </div>

            {/* List Active Matches for Result Entry */}
            <div className="glass p-6 rounded-3xl space-y-4">
              <h3 className="font-display font-extrabold text-base text-zinc-300 flex items-center gap-1.5">
                <Swords className="w-5 h-5 text-indigo-400" />
                Active Scorelines (Awaiting Result)
              </h3>

              <div className="space-y-4">
                {matches.filter(m => m.status === 'scheduled').map((match) => (
                  <div key={match._id} className="bg-zinc-900/20 border border-zinc-900 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex-1 text-center sm:text-left">
                      <div className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">{match.stage}</div>
                      <div className="text-sm font-semibold text-zinc-250 mt-1">
                        {match.teamA} vs {match.teamB}
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">
                        {new Date(match.kickoffTime).toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        onChange={(e) =>
                          setResultsData((prev) => ({
                            ...prev,
                            [match._id]: { ...prev[match._id], a: parseInt(e.target.value) },
                          }))
                        }
                        className="w-12 bg-zinc-950 border border-zinc-850 rounded-lg py-1.5 text-center text-xs font-bold text-white"
                      />
                      <span className="text-zinc-650">:</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        onChange={(e) =>
                          setResultsData((prev) => ({
                            ...prev,
                            [match._id]: { ...prev[match._id], b: parseInt(e.target.value) },
                          }))
                        }
                        className="w-12 bg-zinc-950 border border-zinc-850 rounded-lg py-1.5 text-center text-xs font-bold text-white"
                      />
                      <button
                        onClick={() => handleResultSubmit(match._id)}
                        disabled={loadingResultId === match._id}
                        className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 ml-2"
                      >
                        {loadingResultId === match._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Lock Scores"}
                      </button>
                    </div>
                  </div>
                ))}
                
                {matches.filter(m => m.status === 'scheduled').length === 0 && (
                  <div className="text-center py-6 text-zinc-550 italic text-xs">
                    No active scheduled matches. Add one above to test.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Comment Moderation */}
        {activeTab === "comments" && (
          <div className="glass p-6 rounded-3xl space-y-4">
            <h3 className="font-display font-extrabold text-base text-red-400 flex items-center gap-1.5">
              <ShieldAlert className="w-5 h-5" />
              Toxicity & Abuse Queue
            </h3>
            <p className="text-xs text-zinc-400">Moderating flagged comments preserves arena safety. AI highlights triggers.</p>

            <div className="space-y-4 pt-2">
              {flaggedComments.map((comment) => (
                <div key={comment._id} className="bg-zinc-900/20 border border-zinc-900 p-4 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center text-[10px] text-zinc-500 font-bold">
                    <span>Posted by @{comment.userId.username}</span>
                    <span className="bg-red-500/10 border border-red-500/20 text-red-400 px-2 py-0.5 rounded-lg flex items-center gap-0.5">
                      <AlertTriangle className="w-3.5 h-3.5" /> Flagged
                    </span>
                  </div>
                  <p className="text-xs text-zinc-350 bg-zinc-950/40 p-3 rounded-xl border border-zinc-900 leading-relaxed">
                    {comment.content}
                  </p>
                  <div className="flex gap-2 text-xs font-semibold">
                    <button
                      onClick={() => handleModerateComment(comment._id, "approve")}
                      disabled={loadingModId === comment._id}
                      className="bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 py-1.5 px-4 rounded-lg flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => handleModerateComment(comment._id, "delete")}
                      disabled={loadingModId === comment._id}
                      className="bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 py-1.5 px-4 rounded-lg flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              ))}

              {flaggedComments.length === 0 && (
                <div className="text-center py-12 text-zinc-550 italic text-xs">
                  Clean slate. No comments reported or flagged!
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Hot Takes Settlement */}
        {activeTab === "takes" && (
          <div className="glass p-6 rounded-3xl space-y-4">
            <h3 className="font-display font-extrabold text-base text-amber-500 flex items-center gap-1.5">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              Hot Takes Settlement
            </h3>
            <p className="text-xs text-zinc-400">Resolve claims as Correct or Wrong. Resolving as Correct awards +10 pts to the author.</p>

            <div className="space-y-4 pt-2">
              {activeTakes.map((take) => (
                <div key={take._id} className="bg-zinc-900/20 border border-zinc-900 p-4 rounded-2xl space-y-3">
                  <div className="text-[10px] text-zinc-500 font-bold">
                    Proposed by @{take.authorId.username}
                  </div>
                  <p className="text-xs font-semibold text-zinc-200">
                    "{take.content}"
                  </p>
                  <div className="flex gap-2 text-xs font-semibold">
                    <button
                      onClick={() => handleResolveHotTake(take._id, "correct")}
                      disabled={loadingModId === take._id}
                      className="bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 py-1.5 px-4 rounded-lg flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Correct (+10 pts)
                    </button>
                    <button
                      onClick={() => handleResolveHotTake(take._id, "wrong")}
                      disabled={loadingModId === take._id}
                      className="bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 py-1.5 px-4 rounded-lg flex items-center gap-1"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" /> Wrong (0 pts)
                    </button>
                  </div>
                </div>
              ))}

              {activeTakes.length === 0 && (
                <div className="text-center py-12 text-zinc-550 italic text-xs">
                  All hot takes settled. Active feed empty!
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
