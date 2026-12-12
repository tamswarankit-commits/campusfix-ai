// Shared constants for complaint categories, departments, priorities and statuses.
// Kept free of framework imports so it can be used by the server, the browser and tests.

export const CATEGORIES = [
  "Electrical",
  "Plumbing & Water",
  "Internet & Wi-Fi",
  "Cleanliness & Hygiene",
  "Furniture & Infrastructure",
  "Hostel",
  "Mess & Canteen",
  "Academic",
  "Security & Safety",
  "Lab & IT Equipment",
  "Transport",
  "Other",
];

// Which department resolves which category (automatic routing).
export const CATEGORY_DEPARTMENT = {
  Electrical: "Electrical Maintenance",
  "Plumbing & Water": "Civil & Plumbing",
  "Internet & Wi-Fi": "IT Services",
  "Cleanliness & Hygiene": "Housekeeping",
  "Furniture & Infrastructure": "Civil & Plumbing",
  Hostel: "Hostel Office",
  "Mess & Canteen": "Mess Committee",
  Academic: "Academic Section",
  "Security & Safety": "Security Office",
  "Lab & IT Equipment": "IT Services",
  Transport: "Transport Office",
  Other: "Administration",
};

export const DEPARTMENTS = [...new Set(Object.values(CATEGORY_DEPARTMENT))];

export const PRIORITIES = ["Low", "Medium", "High", "Critical"];

export const STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"];

// Target resolution time (hours) per priority, used for SLA / overdue checks.
export const SLA_HOURS = { Critical: 12, High: 48, Medium: 96, Low: 168 };
