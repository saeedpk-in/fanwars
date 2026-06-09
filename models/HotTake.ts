import mongoose, { Schema } from "mongoose";

const HotTakeSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    agreeVotes: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    disagreeVotes: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    status: { type: String, enum: ["active", "correct", "wrong"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.models.HotTake || mongoose.model("HotTake", HotTakeSchema);
