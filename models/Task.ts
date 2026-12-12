import { Schema, models, model } from "mongoose";

const TaskSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    skill: { type: Schema.Types.ObjectId, ref: "Skill" },
    title: { type: String, required: true, trim: true },
    status: { type: String, enum: ["todo", "in-progress", "done"], default: "todo" },
    xpReward: { type: Number, default: 30 },
    progressGain: { type: Number, default: 0 },
    dueDate: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export default models.Task || model("Task", TaskSchema);