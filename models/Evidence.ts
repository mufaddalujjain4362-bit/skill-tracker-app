import { Schema, models, model } from "mongoose";

const EvidenceSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    skill: { type: Schema.Types.ObjectId, ref: "Skill", required: true },
    type: { type: String, enum: ["certificate", "project", "course"], required: true },
    title: { type: String, required: true, trim: true },
    url: { type: String },
    issuedBy: { type: String },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default models.Evidence || model("Evidence", EvidenceSchema);