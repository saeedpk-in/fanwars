"use server";

import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { z } from "zod";

const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be under 20 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain alphanumeric characters and underscores"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  favoriteTeam: z.string().min(1, "Please select a favorite team"),
  state: z.string().min(1, "Please select a state"),
});

export async function registerUser(formData: z.infer<typeof registerSchema>) {
  try {
    await dbConnect();

    // Validate form inputs
    const validated = registerSchema.safeParse(formData);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const { username, email, password, favoriteTeam, state } = validated.data;
    const normalizedEmail = email.toLowerCase().trim();
    const trimmedUsername = username.trim();

    // Check for existing user by email
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return { success: false, error: "Email is already registered" };
    }

    // Check for existing user by username (case-insensitive search)
    const existingUsername = await User.findOne({
      username: { $regex: new RegExp(`^${trimmedUsername}$`, "i") },
    });
    if (existingUsername) {
      return { success: false, error: "Username is already taken" };
    }

    // Hash the password securely
    const hashedPassword = await bcrypt.hash(password, 12);

    // If it's the first user, we can make them admin, or we'll seed the admin later.
    // Let's set role based on whether an admin exists already, or let it be 'user' by default.
    const isFirstUser = (await User.countDocuments({})) === 0;
    const role = isFirstUser ? "admin" : "user";

    await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      favoriteTeam,
      state,
      role,
    });

    return { success: true };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { success: false, error: "An unexpected error occurred. Please try again." };
  }
}
