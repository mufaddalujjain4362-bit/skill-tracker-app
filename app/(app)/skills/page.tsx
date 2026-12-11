import SkillsManager from "@/components/SkillsManager";
import EvidenceManager from "@/components/EvidenceManager";

export default function SkillsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Skills & Evidence</h1>
        <p className="text-slate-500 text-sm mt-1">
          Manage tracked technical skills and attach certificates, courses, or project links as proof.
        </p>
      </div>
      <SkillsManager />
      <div>
        <h2 className="text-xl font-semibold mb-3">Evidence</h2>
        <EvidenceManager />
      </div>
    </div>
  );
}