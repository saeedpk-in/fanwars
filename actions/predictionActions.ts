"use server";

import dbConnect from "@/lib/dbConnect";
import Match from "@/models/Match";
import Prediction from "@/models/Prediction";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const predictionSchema = z.object({
  matchId: z.string().min(1),
  predictedWinner: z.enum(["A", "B", "draw"]),
  scoreA: z.number().int().min(0, "Score cannot be negative"),
  scoreB: z.number().int().min(0, "Score cannot be negative"),
});

export async function submitPrediction(formData: z.infer<typeof predictionSchema>) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to make a prediction" };
    }

    await dbConnect();

    // Validate inputs
    const validated = predictionSchema.safeParse(formData);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const { matchId, predictedWinner, scoreA, scoreB } = validated.data;

    // Retrieve the match to check kickoff rules
    const match = await Match.findById(matchId);
    if (!match) {
      return { success: false, error: "Match not found" };
    }

    if (match.status === "finished") {
      return { success: false, error: "Match has already finished" };
    }

    const now = new Date();
    if (now >= new Date(match.kickoffTime)) {
      return { success: false, error: "Predictions closed. Match has kicked off!" };
    }

    // Upsert user prediction
    await Prediction.findOneAndUpdate(
      { userId: session.user.id, matchId },
      {
        predictedWinner,
        scoreA,
        scoreB,
        pointsEarned: 0, // Reset/initialize points until resolved
      },
      { upsert: true, new: true }
    );

    revalidatePath(`/matches/${matchId}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    console.error("Prediction submission error:", error);
    return { success: false, error: "Failed to submit prediction. Try again." };
  }
}
