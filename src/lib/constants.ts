export const ORGANS = ["Kidney", "Liver", "Heart", "Lungs", "Pancreas", "Cornea", "Bone marrow", "Skin", "Blood", "Platelets"];
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
export const URGENCY = ["normal", "urgent", "critical"];
export const AID_CATEGORIES = ["Surgery", "Transplant", "Cancer treatment", "Medicines", "Hospital bills", "Dialysis", "Other"];

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
