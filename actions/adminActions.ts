"use server";

import dbConnect from "@/lib/dbConnect";
import Match from "@/models/Match";
import Prediction from "@/models/Prediction";
import User from "@/models/User";
import Comment from "@/models/Comment";
import HotTake from "@/models/HotTake";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { uploadImageToImageKit } from "@/lib/imagekit";

const createMatchSchema = z.object({
  teamA: z.string().min(1, "Team A name is required"),
  teamB: z.string().min(1, "Team B name is required"),
  kickoffTime: z.string().min(1, "Kickoff time is required"),
  stage: z.string().min(1, "Stage is required"),
  logoA: z.string().optional(),
  logoB: z.string().optional(),
  thumbnail: z.string().optional(),
});

export async function createMatch(formData: z.infer<typeof createMatchSchema>) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized. Admin access required." };
    }

    await dbConnect();

    const validated = createMatchSchema.safeParse(formData);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const { teamA, teamB, kickoffTime, stage, logoA, logoB, thumbnail } = validated.data;

    await Match.create({
      teamA,
      teamB,
      kickoffTime: new Date(kickoffTime),
      stage,
      status: "scheduled",
      logoA: logoA || "",
      logoB: logoB || "",
      thumbnail: thumbnail || "",
    });

    revalidatePath("/admin");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Create match error:", error);
    return { success: false, error: "Failed to create match" };
  }
}

export async function updateMatchResult(matchId: string, resultA: number, resultB: number) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized. Admin access required." };
    }

    await dbConnect();

    const match = await Match.findById(matchId);
    if (!match) {
      return { success: false, error: "Match not found" };
    }

    if (match.status === "finished") {
      return { success: false, error: "Match result has already been entered" };
    }

    // Determine actual winner
    let actualWinner: "A" | "B" | "draw" = "draw";
    if (resultA > resultB) actualWinner = "A";
    else if (resultB > resultA) actualWinner = "B";

    // Set match as finished
    match.resultA = resultA;
    match.resultB = resultB;
    match.status = "finished";
    await match.save();

    // Fetch all predictions for this match
    const predictions = await Prediction.find({ matchId });

    for (const pred of predictions) {
      let pointsEarned = 0;

      // Rule 1: Correct Winner (+5 pts)
      if (pred.predictedWinner === actualWinner) {
        pointsEarned += 5;
      }

      // Rule 2: Exact Score (+15 pts)
      if (pred.scoreA === resultA && pred.scoreB === resultB) {
        pointsEarned += 15;
      }

      // Save points earned to prediction
      pred.pointsEarned = pointsEarned;
      await pred.save();

      if (pointsEarned > 0) {
        // Increment user's score
        const user = await User.findById(pred.userId);
        if (user) {
          user.points += pointsEarned;

          // Badges and gamification engine
          const badgesSet = new Set(user.badges);

          // "Score Genius" badge for exact score prediction (20 pts)
          if (pointsEarned === 20 && !badgesSet.has("Score Genius")) {
            user.badges.push("Score Genius");
          }

          // "Prediction Master" badge for 5+ correct winner predictions
          const totalCorrectWinnerCount = await Prediction.countDocuments({
            userId: user._id,
            pointsEarned: { $gte: 5 },
          });

          if (totalCorrectWinnerCount >= 5 && !badgesSet.has("Prediction Master")) {
            user.badges.push("Prediction Master");
          }

          // "Football Analyst" badge for 10+ predictions submitted
          const totalPredictionsSubmitted = await Prediction.countDocuments({ userId: user._id });
          if (totalPredictionsSubmitted >= 10 && !badgesSet.has("Football Analyst")) {
            user.badges.push("Football Analyst");
          }

          await user.save();
        }
      }
    }

    revalidatePath("/admin");
    revalidatePath("/dashboard");
    revalidatePath(`/matches/${matchId}`);
    revalidatePath("/leaderboards");
    return { success: true };
  } catch (error) {
    console.error("Update match result error:", error);
    return { success: false, error: "Failed to update match result" };
  }
}

export async function moderateComment(commentId: string, action: "approve" | "delete") {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    await dbConnect();

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return { success: false, error: "Comment not found" };
    }

    if (action === "approve") {
      comment.reported = false;
      comment.isFlagged = false;
      comment.reportedBy = [];
      comment.moderated = true;
      await comment.save();
    } else {
      await Comment.findByIdAndDelete(commentId);
    }

    revalidatePath("/admin");
    revalidatePath(`/matches/${comment.matchId}`);
    return { success: true };
  } catch (error) {
    console.error("Moderate comment error:", error);
    return { success: false, error: "Failed to moderate comment" };
  }
}

export async function resolveHotTake(hotTakeId: string, resolution: "correct" | "wrong") {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    await dbConnect();

    const hotTake = await HotTake.findById(hotTakeId);
    if (!hotTake) {
      return { success: false, error: "Hot take not found" };
    }

    if (hotTake.status !== "active") {
      return { success: false, error: "Hot take has already been resolved" };
    }

    hotTake.status = resolution;
    await hotTake.save();

    // Award +10 points to the author if hot take is correct
    if (resolution === "correct") {
      const user = await User.findById(hotTake.authorId);
      if (user) {
        user.points += 10;
        
        // "Hot Take King" badge if user has 3+ correct hot takes
        const badgesSet = new Set(user.badges);
        const correctTakes = await HotTake.countDocuments({
          authorId: user._id,
          status: "correct",
        });

        if (correctTakes >= 3 && !badgesSet.has("Hot Take King")) {
          user.badges.push("Hot Take King");
        }

        await user.save();
      }
    }

    revalidatePath("/admin");
    revalidatePath("/hot-takes");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Resolve hot take error:", error);
    return { success: false, error: "Failed to resolve hot take" };
  }
}

export async function uploadMatchAsset(base64Data: string, type: "logo" | "thumbnail") {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized. Admin access required." };
    }

    await dbConnect();

    const fileName = `${type}_${Date.now()}.jpg`;
    const imageUrl = await uploadImageToImageKit(base64Data, fileName);

    return { success: true, imageUrl };
  } catch (error: any) {
    console.error("Failed to upload match asset:", error);
    return { success: false, error: "Failed to upload asset" };
  }
}
