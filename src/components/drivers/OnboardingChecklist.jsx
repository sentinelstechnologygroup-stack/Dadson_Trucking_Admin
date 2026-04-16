import { CheckCircle2, Circle, ArrowRight } from "lucide-react";

const ONBOARDING_STEPS = [
  { id: "profile", label: "Create Driver Profile", description: "Basic driver info & contact details" },
  { id: "cdl", label: "Upload CDL", description: "Commercial driver's license" },
  { id: "medical", label: "Upload Medical Card", description: "Medical certification for DOT" },
  { id: "mvr", label: "Upload MVR", description: "Motor vehicle record" },
  { id: "truck", label: "Assign Truck", description: "Assign company truck & trailer" },
  { id: "activate", label: "Activate Driver", description: "Mark as available for loads" },
];

export default function OnboardingChecklist({ driver, complianceDocs }) {
  const completedSteps = [];

  // Check profile
  if (driver?.name && driver?.hire_date) completedSteps.push("profile");

  // Check documents
  if (complianceDocs.find(d => d.document_type === "cdl_license" && d.file_url)) completedSteps.push("cdl");
  if (complianceDocs.find(d => d.document_type === "medical_certificate" && d.file_url)) completedSteps.push("medical");
  if (complianceDocs.find(d => d.document_type === "motor_vehicle_record" && d.file_url)) completedSteps.push("mvr");

  // Check truck assignment
  if (driver?.truck_number) completedSteps.push("truck");

  // Check if active
  if (driver?.status === "available") completedSteps.push("activate");

  const progress = Math.round((completedSteps.length / ONBOARDING_STEPS.length) * 100);
  const isOnboarding = driver?.status === "onboarding" || progress < 100;

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
        <p className="text-sm font-bold text-slate-700">Onboarding Progress</p>
      </div>

      <div className="p-4 space-y-3">
        {/* Progress bar */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600">{progress}% Complete</span>
            <span className="text-xs text-slate-500">{completedSteps.length}/{ONBOARDING_STEPS.length}</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${progress === 100 ? "bg-green-500" : "bg-blue-500"}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-2 pt-2">
          {ONBOARDING_STEPS.map((step, i) => {
            const isCompleted = completedSteps.includes(step.id);
            return (
              <div key={step.id} className="flex items-start gap-3">
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-300 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-semibold ${isCompleted ? "text-slate-600" : "text-slate-700"}`}>
                    {step.label}
                  </p>
                  <p className="text-xs text-slate-500">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {isOnboarding && (
          <button className="w-full mt-3 h-8 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1">
            <ArrowRight className="w-3.5 h-3.5" /> Continue Onboarding
          </button>
        )}
      </div>
    </div>
  );
}