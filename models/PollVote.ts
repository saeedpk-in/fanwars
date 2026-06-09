import mongoose, { Schema } from "mongoose";

const PollVoteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    matchId: { type: Schema.Types.ObjectId, ref: "Match", required: true },
    selectedOption: { type: String, enum: ["A", "B", "draw"], required: true },
  },
  { timestamps: true }
);

// One poll vote per user per match
PollVoteSchema.index({ userId: 1, matchId: 1 }, { unique: true });

export default mongoose.models.PollVote || mongoose.model("PollVote", PollVoteSchema);
