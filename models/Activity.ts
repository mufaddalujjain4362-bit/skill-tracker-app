import { Schema, models, model } from "mongoose";

const ActivitySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    message: { type: String, required: true },
    xpDelta: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default models.Activity || model("Activity", ActivitySchema);