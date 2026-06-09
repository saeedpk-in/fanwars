"use client";

import React, { useState } from "react";
import { addComment, upvoteComment, reportComment } from "@/actions/commentActions";
import { MessageSquare, ThumbsUp, AlertTriangle, CornerDownRight, Reply, Loader2 } from "lucide-react";

interface CommentType {
  _id: string;
  content: string;
  userId: {
    _id: string;
    username: string;
    favoriteTeam: string;
    state: string;
  };
  upvotes: string[];
  parentCommentId: string | null;
  reported: boolean;
  isFlagged: boolean;
  createdAt: string;
}

interface MatchCommentSectionProps {
  matchId: string;
  currentUserId: string;
  isAdmin: boolean;
  comments: CommentType[];
}

export default function MatchCommentSection({
  matchId,
  currentUserId,
  isAdmin,
  comments,
}: MatchCommentSectionProps) {
  const [newCommentText, setNewCommentText] = useState("");
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState<string | null>(null); // 'main' or commentId for replies
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const handleAddComment = async (e: React.FormEvent, parentId: string | null = null) => {
    e.preventDefault();
    const content = parentId ? replyText : newCommentText;
    if (!content.trim()) return;

    setLoading(parentId || "main");
    setError("");
    setFeedback("");

    try {
      const res = await addComment({
        matchId,
        content,
        parentCommentId: parentId,
      });

      if (res.success) {
        if (parentId) {
          setReplyText("");
          setReplyToId(null);
        } else {
          setNewCommentText("");
        }
        if (res.flagged) {
          setFeedback(res.message || "Comment flagged by AI.");
        }
      } else {
        setError(res.error || "Failed to post comment");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(null);
    }
  };

  const handleUpvote = async (commentId: string) => {
    try {
      await upvoteComment(commentId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReport = async (commentId: string) => {
    try {
      const res = await reportComment(commentId);
      if (res.success) {
        alert(res.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Group comments: Main comments vs Replies
  const mainComments = comments.filter((c) => !c.parentCommentId);
  const repliesMap: Record<string, CommentType[]> = {};
  comments.forEach((c) => {
    if (c.parentCommentId) {
      const pid = c.parentCommentId.toString();
      if (!repliesMap[pid]) repliesMap[pid] = [];
      repliesMap[pid].push(c);
    }
  });

  const renderCommentCard = (comment: CommentType, isReply = false) => {
    const hasUpvoted = comment.upvotes.includes(currentUserId);
    
    // Hide content if flagged by AI and user is not Admin or Author
    const showFlaggedWarning = comment.isFlagged || comment.reported;
    const hideContent = showFlaggedWarning && !isAdmin && comment.userId._id !== currentUserId;
    const displayContent = hideContent 
      ? "[Comment flagged for toxicity/spam review by AI]" 
      : comment.content;

    return (
      <div
        key={comment._id}
        className={`p-4 rounded-2xl border transition-all ${
          isReply 
            ? "bg-zinc-900/10 border-zinc-900/60 ml-4 sm:ml-8" 
            : "bg-zinc-900/30 border-zinc-900"
        } ${showFlaggedWarning ? "border-amber-500/20 bg-amber-500/[0.02]" : ""}`}
      >
        <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-zinc-200">@{comment.userId.username}</span>
            <span className="bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded text-[10px] font-semibold">
              {comment.userId.favoriteTeam} Fan
            </span>
            <span className="text-zinc-650">•</span>
            <span className="text-zinc-500 text-[10px]">{comment.userId.state}</span>
          </div>
          <span className="text-[10px] text-zinc-550">
            {new Date(comment.createdAt).toLocaleDateString("en-IN", {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })}
          </span>
        </div>

        <p className={`text-sm leading-relaxed ${hideContent ? "text-zinc-500 italic text-xs" : "text-zinc-300"}`}>
          {displayContent}
        </p>

        {showFlaggedWarning && (
          <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
            <AlertTriangle className="w-3 h-3" />
            Under Moderation Review
          </div>
        )}

        <div className="mt-3.5 flex items-center gap-4 text-xs font-semibold text-zinc-500">
          <button
            onClick={() => handleUpvote(comment._id)}
            className={`flex items-center gap-1 hover:text-emerald-400 transition-colors ${
              hasUpvoted ? "text-emerald-400" : ""
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{comment.upvotes.length}</span>
          </button>

          {!isReply && (
            <button
              onClick={() => {
                setReplyToId(replyToId === comment._id ? null : comment._id);
                setReplyText("");
              }}
              className="flex items-center gap-1 hover:text-zinc-300 transition-colors"
            >
              <Reply className="w-3.5 h-3.5" />
              Reply
            </button>
          )}

          <button
            onClick={() => handleReport(comment._id)}
            className="text-[10px] font-medium text-zinc-600 hover:text-red-400 transition-colors ml-auto"
          >
            Report Abuse
          </button>
        </div>

        {/* Reply Submission Input */}
        {replyToId === comment._id && (
          <form onSubmit={(e) => handleAddComment(e, comment._id)} className="mt-4 flex gap-2">
            <input
              type="text"
              required
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Reply to this debate..."
              className="flex-1 bg-zinc-950 border border-zinc-850 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 outline-none transition-all"
            />
            <button
              type="submit"
              disabled={loading === comment._id}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1 shrink-0"
            >
              {loading === comment._id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Post"}
            </button>
          </form>
        )}
      </div>
    );
  };

  return (
    <div className="glass p-6 rounded-3xl space-y-6">
      <h3 className="font-display font-black text-lg text-white uppercase tracking-tight flex items-center gap-2 border-b border-zinc-900 pb-4">
        <MessageSquare className="w-5 h-5 text-emerald-400" />
        Debate Arena
      </h3>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-2.5 px-4 rounded-xl">
          {error}
        </div>
      )}

      {feedback && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs py-2.5 px-4 rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          {feedback}
        </div>
      )}

      {/* Main Comment Input */}
      <form onSubmit={(e) => handleAddComment(e)} className="flex gap-2">
        <input
          type="text"
          required
          value={newCommentText}
          onChange={(e) => setNewCommentText(e.target.value)}
          placeholder="Speak your mind, support your side..."
          className="flex-1 bg-zinc-900 border border-zinc-850 focus:border-emerald-500 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition-all"
        />
        <button
          type="submit"
          disabled={loading === "main"}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-zinc-950 font-extrabold px-5 py-3 rounded-xl text-sm flex items-center justify-center gap-1 shrink-0"
        >
          {loading === "main" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post"}
        </button>
      </form>

      {/* Thread list */}
      <div className="space-y-4 pt-2 max-h-[500px] overflow-y-auto pr-1">
        {mainComments.length > 0 ? (
          mainComments.map((comment) => (
            <div key={comment._id} className="space-y-2">
              {renderCommentCard(comment)}
              
              {/* Nested replies */}
              {repliesMap[comment._id]?.map((reply) => (
                <div key={reply._id} className="flex gap-2.5">
                  <div className="pl-4 sm:pl-8 flex items-start text-zinc-700 pt-2 shrink-0">
                    <CornerDownRight className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    {renderCommentCard(reply, true)}
                  </div>
                </div>
              ))}
            </div>
          ))
        ) : (
          <div className="text-sm text-zinc-500 italic text-center py-8 bg-zinc-900/15 border border-zinc-900 border-dashed rounded-2xl">
            No arguments raised yet. Spark the debate!
          </div>
        )}
      </div>
    </div>
  );
}
