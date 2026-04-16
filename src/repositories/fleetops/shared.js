// src/repositories/fleetops/shared.js
import { getDocs } from "firebase/firestore";

export async function readCollection(q, mapper) {
  const snap = await getDocs(q);
  return snap.docs.map((docSnap) => mapper({ id: docSnap.id, ...docSnap.data() }));
}
