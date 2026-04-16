// src/pages/FleetMaintenance.jsx
import FeaturePageShell from "@/components/platform/FeaturePageShell";
import { maintenanceRepo } from "@/services/platformGateway";

export default function FleetMaintenance() {
  return (
    <FeaturePageShell
      title="Fleet Maintenance"
      description="Expanded maintenance planning, service records, and fleet readiness workflows."
      repo={maintenanceRepo}
      blockedItems={["Fleet service board", "Vehicle-level history", "Maintenance readiness dashboard", "Vendor repair workflow"]}
    />
  );
}
