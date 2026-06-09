import mongoose, { Schema } from "mongoose";

const MatchSchema = new Schema(
  {
    teamA: { type: String, required: true },
    teamB: { type: String, required: true },
    kickoffTime: { type: Date, required: true },
    status: { type: String, enum: ["scheduled", "finished"], default: "scheduled" },
    resultA: { type: Number, default: null },
    resultB: { type: Number, default: null },
    stage: { type: String, required: true },
    logoA: { type: String, default: "" },
    logoB: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Match || mongoose.model("Match", MatchSchema);
