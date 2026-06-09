"use server";

import dbConnect from "@/lib/dbConnect";
import HotTake from "@/models/HotTake";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const hotTakeSchema = z.object({
  content: z.string().min(5, "Hot take must be at least 5 characters").max(120, "Hot take must be under 120 characters"),
});

export async function submitHotTake(formData: z.infer<typeof hotTakeSchema>) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to post a hot take" };
    }

    await dbConnect();

    const validated = hotTakeSchema.safeParse(formData);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const { content } = validated.data;

    await HotTake.create({
      authorId: session.user.id,
      content,
      agreeVotes: [],
      disagreeVotes: [],
      status: "active",
    });

    revalidatePath("/hot-takes");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    console.error("Submit hot take error:", error);
    return { success: false, error: "Failed to submit hot take" };
  }
}

export async function voteHotTake(hotTakeId: string, voteType: "agree" | "disagree") {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to vote on hot takes" };
    }

    await dbConnect();

    const hotTake = await HotTake.findById(hotTakeId);
    if (!hotTake) {
      return { success: false, error: "Hot take not found" };
    }

    if (hotTake.status !== "active") {
      return { success: false, error: "This hot take is already resolved and locked" };
    }

    const userIdStr = session.user.id;

    const hasAgreed = hotTake.agreeVotes.some((id: any) => id.toString() === userIdStr);
    const hasDisagreed = hotTake.disagreeVotes.some((id: any) => id.toString() === userIdStr);

    if (voteType === "agree") {
      if (hasAgreed) {
        // Toggle off agree
        hotTake.agreeVotes = hotTake.agreeVotes.filter((id: any) => id.toString() !== userIdStr);
      } else {
        // Add agree, remove disagree if present
        hotTake.agreeVotes.push(userIdStr);
        hotTake.disagreeVotes = hotTake.disagreeVotes.filter((id: any) => id.toString() !== userIdStr);
      }
    } else {
      if (hasDisagreed) {
        // Toggle off disagree
        hotTake.disagreeVotes = hotTake.disagreeVotes.filter((id: any) => id.toString() !== userIdStr);
      } else {
        // Add disagree, remove agree if present
        hotTake.disagreeVotes.push(userIdStr);
        hotTake.agreeVotes = hotTake.agreeVotes.filter((id: any) => id.toString() !== userIdStr);
      }
    }

    await hotTake.save();
    revalidatePath("/hot-takes");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Vote hot take error:", error);
    return { success: false, error: "Failed to submit vote" };
  }
}
