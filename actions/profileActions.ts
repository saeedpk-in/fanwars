"use server";

import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { uploadImageToImageKit } from "@/lib/imagekit";
import { revalidatePath } from "next/cache";

export async function updateProfileImage(profileImage: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to update your avatar" };
    }

    await dbConnect();

    let finalImageUrl = profileImage;

    // If it is a base64 custom uploaded photo, upload it to ImageKit
    if (profileImage.startsWith("data:image/")) {
      const fileName = `avatar_${session.user.id}_${Date.now()}.jpg`;
      finalImageUrl = await uploadImageToImageKit(profileImage, fileName);
    }

    // Save to database
    await User.findByIdAndUpdate(session.user.id, {
      profileImage: finalImageUrl,
    });

    revalidatePath("/dashboard");
    revalidatePath("/leaderboards");
    return { success: true, imageUrl: finalImageUrl };
  } catch (error: any) {
    console.error("Failed to update profile image:", error);
    return { success: false, error: "An unexpected error occurred while saving your avatar." };
  }
}
