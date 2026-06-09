"use server";

import dbConnect from "@/lib/dbConnect";
import Comment from "@/models/Comment";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const TOXIC_WORDS = ["fuck", "shit", "asshole", "bitch", "bastard", "cunt", "noob", "fraud", "rigged", "choke"];

function runAIModeration(content: string) {
  const normalized = content.toLowerCase();
  
  // Toxicity check
  const hasToxicWord = TOXIC_WORDS.some((word) => normalized.includes(word));
  
  // Spam detection (URLs or repetitive patterns)
  const hasURL = /https?:\/\/[^\s]+/.test(normalized);
  const isRepetitive = /(.)\1{4,}/.test(normalized); // 5+ repeating characters
  
  return {
    isFlagged: hasToxicWord || hasURL || isRepetitive,
    reason: hasToxicWord ? "Toxicity detected" : hasURL ? "Links/Spam detected" : isRepetitive ? "Repetitive spam pattern" : null,
  };
}

const addCommentSchema = z.object({
  matchId: z.string().min(1),
  content: z.string().min(1, "Comment cannot be empty").max(500, "Comment must be under 500 characters"),
  parentCommentId: z.string().optional().nullable(),
});

export async function addComment(formData: z.infer<typeof addCommentSchema>) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to post a comment" };
    }

    await dbConnect();

    const validated = addCommentSchema.safeParse(formData);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const { matchId, content, parentCommentId } = validated.data;

    // AI Auto-moderation check
    const modResult = runAIModeration(content);

    const comment = await Comment.create({
      userId: session.user.id,
      matchId,
      content,
      parentCommentId: parentCommentId || null,
      isFlagged: modResult.isFlagged,
    });

    revalidatePath(`/matches/${matchId}`);
    
    if (modResult.isFlagged) {
      return { 
        success: true, 
        flagged: true, 
        message: `Your comment was submitted but is flagged for review by AI: ${modResult.reason}` 
      };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Add comment error:", error);
    return { success: false, error: "Failed to add comment" };
  }
}

export async function upvoteComment(commentId: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to upvote" };
    }

    await dbConnect();

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return { success: false, error: "Comment not found" };
    }

    const hasUpvoted = comment.upvotes.includes(session.user.id);
    if (hasUpvoted) {
      // Remove upvote
      comment.upvotes = comment.upvotes.filter((id: any) => id.toString() !== session.user.id);
    } else {
      // Add upvote
      comment.upvotes.push(session.user.id);
    }

    await comment.save();
    revalidatePath(`/matches/${comment.matchId}`);
    return { success: true };
  } catch (error) {
    console.error("Upvote comment error:", error);
    return { success: false, error: "Failed to update upvote" };
  }
}

export async function reportComment(commentId: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to report" };
    }

    await dbConnect();

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return { success: false, error: "Comment not found" };
    }

    const alreadyReported = comment.reportedBy.includes(session.user.id);
    if (!alreadyReported) {
      comment.reportedBy.push(session.user.id);
      comment.reported = true;
      await comment.save();
    }

    revalidatePath(`/matches/${comment.matchId}`);
    return { success: true, message: "Comment has been reported for review" };
  } catch (error) {
    console.error("Report comment error:", error);
    return { success: false, error: "Failed to report comment" };
  }
}
