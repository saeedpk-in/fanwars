"use server";

import dbConnect from "@/lib/dbConnect";
import Match from "@/models/Match";
import PollVote from "@/models/PollVote";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

const pollVoteSchema = z.object({
  matchId: z.string().min(1),
  selectedOption: z.enum(["A", "B", "draw"]),
});

export async function submitPollVote(formData: z.infer<typeof pollVoteSchema>) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to vote in the poll" };
    }

    await dbConnect();

    const validated = pollVoteSchema.safeParse(formData);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const { matchId, selectedOption } = validated.data;

    const match = await Match.findById(matchId);
    if (!match) {
      return { success: false, error: "Match not found" };
    }

    const now = new Date();
    if (now >= new Date(match.kickoffTime)) {
      return { success: false, error: "Polls closed. Match has kicked off!" };
    }

    await PollVote.findOneAndUpdate(
      { userId: session.user.id, matchId },
      { selectedOption },
      { upsert: true, new: true }
    );

    revalidatePath(`/matches/${matchId}`);
    return { success: true };
  } catch (error: any) {
    console.error("Poll vote error:", error);
    return { success: false, error: "Failed to submit poll vote" };
  }
}

export async function getPollAnalytics(matchId: string) {
  try {
    await dbConnect();
    const matchObjectId = new mongoose.Types.ObjectId(matchId);

    // National statistics
    const nationalStats = await PollVote.aggregate([
      { $match: { matchId: matchObjectId } },
      { $group: { _id: "$selectedOption", count: { $sum: 1 } } },
    ]);

    const totalVotes = nationalStats.reduce((sum, item) => sum + item.count, 0);

    const nationalPercentages = {
      A: totalVotes > 0 ? Math.round(((nationalStats.find((i) => i._id === "A")?.count || 0) / totalVotes) * 100) : 0,
      B: totalVotes > 0 ? Math.round(((nationalStats.find((i) => i._id === "B")?.count || 0) / totalVotes) * 100) : 0,
      draw: totalVotes > 0 ? Math.round(((nationalStats.find((i) => i._id === "draw")?.count || 0) / totalVotes) * 100) : 0,
      total: totalVotes,
    };

    // State-wise statistics using lookup to grab the user's state
    const stateStats = await PollVote.aggregate([
      { $match: { matchId: matchObjectId } },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $group: {
          _id: { state: "$user.state", option: "$selectedOption" },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.state",
          votes: {
            $push: { option: "$_id.option", count: "$count" },
          },
          totalStateVotes: { $sum: "$count" },
        },
      },
    ]);

    const stateAnalytics = stateStats.map((item) => {
      const getOptionPct = (opt: string) => {
        const optionData = item.votes.find((v: any) => v.option === opt);
        return item.totalStateVotes > 0
          ? Math.round(((optionData?.count || 0) / item.totalStateVotes) * 100)
          : 0;
      };

      return {
        state: item._id,
        A: getOptionPct("A"),
        B: getOptionPct("B"),
        draw: getOptionPct("draw"),
        total: item.totalStateVotes,
      };
    });

    return {
      national: nationalPercentages,
      states: stateAnalytics,
    };
  } catch (error) {
    console.error("Failed to aggregate poll analytics:", error);
    return {
      national: { A: 0, B: 0, draw: 0, total: 0 },
      states: [],
    };
  }
}
