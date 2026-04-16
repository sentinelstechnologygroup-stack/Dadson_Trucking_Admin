// src/repositories/fleetops/notificationsRepository.js
import { collection, limit, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { normalizeNotification, normalizeIssue } from "@/adapters/fleetops/fieldMappers";
import { readCollection } from "@/repositories/fleetops/shared";

const notificationsRef = collection(db, "notifications");
const issuesRef = collection(db, "issues");

export async function listUnreadNotifications() {
  return readCollection(query(notificationsRef, orderBy("createdAt", "desc"), limit(100)), normalizeNotification)
    .then((items) => items.filter((item) => !item.isRead));
}

export async function listOpenIssuesForShell() {
  return readCollection(query(issuesRef, orderBy("createdAt", "desc"), limit(100)), normalizeIssue)
    .then((items) => items.filter((item) => item.status === "open"));
}
