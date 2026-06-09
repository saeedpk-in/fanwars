import mongoose, { Schema } from "mongoose";

const PredictionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    matchId: { type: Schema.Types.ObjectId, ref: "Match", required: true },
    predictedWinner: { type: String, enum: ["A", "B", "draw"], required: true },
    scoreA: { type: Number, required: true },
    scoreB: { type: Number, required: true },
    pointsEarned: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// A user can submit only one prediction per match
PredictionSchema.index({ userId: 1, matchId: 1 }, { unique: true });

export default mongoose.models.Prediction || mongoose.model("Prediction", PredictionSchema);
