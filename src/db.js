import { collection, addDoc, getDocs, query, where, serverTimestamp } from "firebase/firestore";
import { db, ensureSignedIn } from "./firebase";

export async function addDrug(drug) {
  const user = await ensureSignedIn();
  return addDoc(collection(db, "drugs"), {
    userId: user.uid,
    name: drug.name,
    dosage: drug.dosage,
    timesPerDay: Number(drug.timesPerDay),
    durationDays: Number(drug.durationDays),
    startDate: new Date().toISOString().slice(0, 10),
    createdAt: serverTimestamp(),
  });
}

export async function getDrugs() {
  const user = await ensureSignedIn();
  const q = query(collection(db, "drugs"), where("userId", "==", user.uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getDoseLogs() {
  const user = await ensureSignedIn();
  const q = query(
    collection(db, "doseLogs"),
    where("userId", "==", user.uid)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
export async function markDose(drugId, scheduledTime, status, drugName = "") {
  const validStatuses = ["taken", "missed", "snoozed"];

  if (!validStatuses.includes(status)) {
    throw new Error("Invalid dose status");
  }

  const user = await ensureSignedIn();
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  return addDoc(collection(db, "doseLogs"), {
    userId: user.uid,
    drugId,
    drugName,
    date,
    scheduledTime,
    status,
    loggedAt: serverTimestamp(),
  });
}