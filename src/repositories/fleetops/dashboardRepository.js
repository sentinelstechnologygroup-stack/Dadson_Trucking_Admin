// src/repositories/fleetops/dashboardRepository.js
import { driversRepository } from "@/repositories/fleetops/driversRepository";
import { loadsRepository } from "@/repositories/fleetops/loadsRepository";
import { issuesRepository } from "@/repositories/fleetops/issuesRepository";
import { documentsRepository } from "@/repositories/fleetops/documentsRepository";
import { settlementsRepository } from "@/repositories/fleetops/settlementsRepository";

export async function getDashboardViewModel() {
  const [loads, drivers, issues, documents, settlements] = await Promise.all([
    loadsRepository.listLoads(),
    driversRepository.listDrivers(),
    issuesRepository.listIssues(),
    documentsRepository.listDocuments(),
    settlementsRepository.listSettlements(),
  ]);

  return {
    loads,
    drivers,
    issues,
    documents,
    settlements,
    routeData: [],
  };
}

export const dashboardRepository = {
  getDashboardViewModel,
};