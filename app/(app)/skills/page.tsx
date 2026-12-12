import SkillsEvidence from "@/components/SkillsEvidence";

export default function SkillsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Skills & Evidence</h1>
        <p className="text-slate-500 text-sm mt-1">
          Manage tracked technical skills and attach certificates, courses, or project links as verifiable proof.
        </p>
      </div>
      <SkillsEvidence />
    </div>
  );
}