import { Schema, models, model } from "mongoose";

const SkillSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "General" },
    level: { type: Number, min: 0, max: 100, default: 0 },   // current competency %
    targetLevel: { type: Number, min: 0, max: 100, default: 100 },
  },
  { timestamps: true }
);

export default models.Skill || model("Skill", SkillSchema);