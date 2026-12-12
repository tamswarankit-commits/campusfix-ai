// Demo data so the dashboards look meaningful on the very first run.
// The admin account comes from ADMIN_EMAIL / ADMIN_PASSWORD (see .env.example).

import bcrypt from "bcryptjs";
import { classifyLocal } from "../ai/classifier.js";

export const DEMO_STUDENT = { email: "student@campusfix.edu", password: "Student@123" };

export function seedUsers() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@campusfix.edu").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123";
  const studentHash = bcrypt.hashSync(DEMO_STUDENT.password, 10);
  return [
    { name: "Campus Administrator", email: adminEmail, passwordHash: bcrypt.hashSync(adminPassword, 10), role: "admin", studentId: null, branch: "Administration", phone: null },
    { name: "Demo Student", email: DEMO_STUDENT.email, passwordHash: studentHash, role: "student", studentId: "BT24CS001", branch: "Computer Science", phone: "9876543210" },
    { name: "Ananya Deshmukh", email: "ananya@campusfix.edu", passwordHash: studentHash, role: "student", studentId: "BT24EC014", branch: "Electronics", phone: null },
    { name: "Rohan Patil", email: "rohan@campusfix.edu", passwordHash: studentHash, role: "student", studentId: "BT23ME031", branch: "Mechanical", phone: null },
    { name: "Sneha Kulkarni", email: "sneha@campusfix.edu", passwordHash: studentHash, role: "student", studentId: "BT24DS022", branch: "Data Science", phone: null },
  ];
}

// [studentIndex(1-4), title, description, location, status, daysAgo, hoursToResolve, rating]
const RAW = [
  [1, "Wi-Fi not working in hostel", "Campus Wi-Fi keeps disconnecting in Hostel Block B since yesterday night, unable to attend online lectures.", "Hostel Block B, 2nd floor", "Resolved", 27, 20, 5],
  [2, "Fan not working in classroom", "The ceiling fan in classroom 204 is not working. It is very hot during afternoon lectures.", "Academic Block, Room 204", "Resolved", 25, 30, 4],
  [3, "Water leakage in washroom", "Tap in the ground floor washroom is leaking continuously and water is being wasted.", "Main Building, Ground floor washroom", "Resolved", 24, 50, 4],
  [4, "Insect found in mess food", "Found an insect in the dal served at lunch today. Food quality needs to be checked urgently.", "Central Mess", "Resolved", 22, 10, 3],
  [1, "Projector not turning on", "Projector in the seminar hall is not turning on, presentations are getting delayed.", "Seminar Hall 1", "Resolved", 20, 26, 5],
  [2, "Garbage not collected", "Dustbins near the canteen are overflowing and smelling bad for two days.", "Canteen area", "Resolved", 18, 40, 4],
  [3, "Bus always late", "College bus on route 4 reaches 30 minutes late every morning, we miss the first lecture.", "Bus Route 4", "In Progress", 16, null, null],
  [4, "Broken benches in lecture hall", "Many benches in lecture hall 2 are broken and students have to stand.", "Lecture Hall 2", "Resolved", 15, 72, 4],
  [1, "Sparks from switch board", "Sparks and burning smell from the switch board near my bed, it is dangerous.", "Hostel Block A, Room 112", "Resolved", 14, 4, 5],
  [2, "No water supply in hostel", "No water supply in hostel bathrooms since morning, whole floor affected.", "Girls Hostel, 1st floor", "Resolved", 12, 8, 4],
  [3, "Lab computers very slow", "Computers in lab 3 are infected with virus and very slow, practicals are getting affected.", "Computer Lab 3", "In Progress", 11, null, null],
  [4, "Attendance wrongly marked", "My attendance for Data Structures is marked absent although I was present on 12th.", "Online portal", "Rejected", 10, 24, null],
  [1, "Stray dogs near main gate", "Stray dogs are chasing students near the main gate in the evening, it is unsafe.", "Main Gate", "In Progress", 9, null, null],
  [2, "Internet very slow in library", "Internet speed in the library is too slow, unable to download study material.", "Central Library", "Pending", 8, null, null],
  [3, "Tube light flickering", "Tube light in the corridor keeps flickering at night.", "Academic Block, 3rd floor corridor", "Resolved", 7, 36, 3],
  [4, "Washroom not cleaned", "Washrooms on the 2nd floor are not cleaned regularly and are very dirty.", "Academic Block, 2nd floor", "In Progress", 6, null, null],
  [1, "Mess food is stale", "Breakfast served in the mess was stale and cold today.", "Central Mess", "Pending", 5, null, null],
  [2, "CCTV not working", "CCTV camera near the girls hostel entrance is not working for a week.", "Girls Hostel entrance", "In Progress", 4, null, null],
  [3, "Door lock broken", "The door lock of my hostel room is broken and cannot be locked.", "Hostel Block C, Room 305", "Pending", 3, null, null],
  [4, "Wifi down in block D", "Wifi router in hostel block D is down since last night.", "Hostel Block D", "Pending", 2, null, null],
  [1, "AC not cooling in seminar hall", "The AC in seminar hall 2 is not cooling, event scheduled tomorrow.", "Seminar Hall 2", "Pending", 1, null, null],
  [3, "Printer out of order", "Department printer is out of order, cannot print lab manuals.", "CSE Department office", "Pending", 1, null, null],
  [2, "Suggestion: photography club", "Suggestion to start a photography club for students interested in photography.", "Student Activity Centre", "Pending", 0, null, null],
];

const NOTES = {
  "In Progress": "Complaint verified. Maintenance team has been assigned.",
  Resolved: "Issue fixed by the maintenance team. Please verify.",
  Rejected: "Attendance records were checked with the faculty and found correct.",
};

export function seedComplaints(userIdsByIndex) {
  const now = Date.now();
  const hour = 3600 * 1000;
  return RAW.map(([u, title, description, location, status, daysAgo, hoursToResolve, rating]) => {
    const ai = classifyLocal({ title, description, location });
    const createdAt = new Date(now - daysAgo * 24 * hour - 5 * hour);
    const closedAt = hoursToResolve ? new Date(createdAt.getTime() + hoursToResolve * hour) : null;
    const progressAt = new Date(createdAt.getTime() + 2 * hour);
    const updates = [{ status: "Pending", note: `Complaint registered. AI routed it to ${ai.department}.`, actorName: "CampusFix AI", actorRole: "system", createdAt }];
    if (status !== "Pending" && status !== "Rejected") updates.push({ status: "In Progress", note: NOTES["In Progress"], actorName: "Campus Administrator", actorRole: "admin", createdAt: progressAt });
    if (status === "Resolved" || status === "Rejected") updates.push({ status, note: NOTES[status], actorName: "Campus Administrator", actorRole: "admin", createdAt: closedAt });
    return {
      userId: userIdsByIndex[u],
      title,
      description,
      location,
      category: ai.category,
      aiCategory: ai.category,
      aiConfidence: ai.confidence,
      aiSource: ai.source,
      aiSummary: ai.summary,
      priority: ai.priority,
      priorityReason: ai.priorityReason,
      department: ai.department,
      status,
      rating: status === "Resolved" ? rating : null,
      feedback: status === "Resolved" && rating >= 4 ? "Thank you, issue fixed quickly." : null,
      createdAt,
      updatedAt: closedAt || (status === "In Progress" ? progressAt : createdAt),
      resolvedAt: status === "Resolved" ? closedAt : null,
      updates,
    };
  });
}
