import mongoose, { Schema } from "mongoose";

const CommentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    matchId: { type: Schema.Types.ObjectId, ref: "Match", required: true },
    content: { type: String, required: true },
    upvotes: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    parentCommentId: { type: Schema.Types.ObjectId, ref: "Comment", default: null },
    reported: { type: Boolean, default: false },
    reportedBy: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    moderated: { type: Boolean, default: false },
    isFlagged: { type: Boolean, default: false }, // AI auto-moderation result
  },
  { timestamps: true }
);

export default mongoose.models.Comment || mongoose.model("Comment", CommentSchema);
