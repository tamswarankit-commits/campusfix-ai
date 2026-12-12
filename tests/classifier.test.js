// Unit tests for the AI engine. Run with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  classifyLocal,
  detectPriority,
  similarity,
  findDuplicate,
} from "../lib/ai/classifier.js";
import { tokenize } from "../lib/ai/naiveBayes.js";
import { CATEGORY_DEPARTMENT } from "../lib/ai/constants.js";

// Complaints the model has NOT seen during training.
const UNSEEN = [
  ["Fan not working", "The ceiling fan in room 12 stopped working and the room is very hot", "Electrical"],
  ["Tap leaking", "The tap in the ground floor washroom is leaking and wasting water", "Plumbing & Water"],
  ["Wifi down", "Campus wifi is not connecting in hostel block D since last night", "Internet & Wi-Fi"],
  ["Garbage everywhere", "Dustbins near block A are overflowing and smelling bad", "Cleanliness & Hygiene"],
  ["Broken chair", "Many chairs and benches in lecture hall 2 are broken", "Furniture & Infrastructure"],
  ["Bad food", "The mess food was stale and had an insect in the dal", "Mess & Canteen"],
  ["Projector issue", "Projector in classroom 301 is not turning on during lectures", "Lab & IT Equipment"],
  ["Bus late", "The college bus on route 4 is late every day", "Transport"],
  ["Phone stolen", "My phone was stolen from the library desk", "Security & Safety"],
  ["Result pending", "My semester exam result is not showing on the portal", "Academic"],
];

test("tokenizer removes stop words and normalises synonyms", () => {
  const tokens = tokenize("The Wi-Fi is not working in my room");
  assert.ok(tokens.includes("wifi"));
  assert.ok(!tokens.includes("the"));
  assert.ok(!tokens.includes("is"));
});

test("classifier predicts the correct category for unseen complaints", () => {
  let correct = 0;
  for (const [title, description, expected] of UNSEEN) {
    const result = classifyLocal({ title, description });
    if (result.category === expected) correct++;
    else console.log(`  miss: "${title}" -> ${result.category} (expected ${expected})`);
  }
  const accuracy = correct / UNSEEN.length;
  console.log(`  accuracy on unseen complaints: ${(accuracy * 100).toFixed(0)}%`);
  assert.ok(accuracy >= 0.8, `accuracy too low: ${accuracy}`);
});

test("classifier returns confidence, department and summary", () => {
  const r = classifyLocal({ title: "No water", description: "No water in hostel bathroom" });
  assert.equal(r.category, "Plumbing & Water");
  assert.equal(r.department, CATEGORY_DEPARTMENT["Plumbing & Water"]);
  assert.ok(r.confidence > 0 && r.confidence <= 1);
  assert.ok(r.summary.length > 0);
  assert.equal(r.alternatives.length, 2);
});

test("unknown text falls back to Other", () => {
  const r = classifyLocal({ title: "xyz", description: "qwerty asdf zxcv" });
  assert.equal(r.category, "Other");
});

test("priority detection finds critical and high urgency", () => {
  assert.equal(detectPriority("There is smoke and sparks from the switch", "Electrical").priority, "Critical");
  assert.equal(detectPriority("Urgent: no water in hostel", "Plumbing & Water").priority, "High");
  assert.equal(detectPriority("Suggestion for a new club", "Other").priority, "Low");
  assert.equal(detectPriority("Chair is broken", "Furniture & Infrastructure").priority, "Medium");
});

test("similarity and duplicate detection", () => {
  assert.ok(similarity("wifi not working in hostel", "hostel wifi not working") > 0.5);
  assert.ok(similarity("wifi not working", "mess food is bad") < 0.1);
  const open = [
    { id: 7, ticket: "CF-0007", category: "Internet & Wi-Fi", title: "Wifi down", description: "Wifi not working in hostel block D", location: "Hostel Block D" },
    { id: 8, ticket: "CF-0008", category: "Electrical", title: "Fan", description: "Fan broken", location: "Room 1" },
  ];
  const dup = findDuplicate(
    { category: "Internet & Wi-Fi", title: "No wifi", description: "Wifi is not working in block D hostel", location: "Hostel Block D" },
    open
  );
  assert.equal(dup?.id, 7);
});
