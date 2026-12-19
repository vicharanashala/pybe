
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

import { readAuthoredData } from "../../tools/lesson-data.mjs";
import { validateSource } from "../../library/learning/sequence-state.mjs";

const steps = await readAuthoredData(
  "new-pr-submissions/hostel-food-filter/js/lessonData.js",
  "LESSON_STEPS",
  { format: "script" },
);

const exercises = steps.filter((step) => step.type === "coding");

assert.equal(exercises.length, 4, "Expected four coding exercises.");

const solutions = [
  {
    code: `menu = [
    {"name": "Idli", "is_veg": True},
    {"name": "Egg Curry", "is_veg": False},
    {"name": "Dal Rice", "is_veg": True},
    {"name": "Paneer Roll", "is_veg": True},
    {"name": "Chicken Curry", "is_veg": False}
]
veg_items = [item["name"] for item in menu if item["is_veg"]]
print(veg_items)`,
    output: "['Idli', 'Dal Rice', 'Paneer Roll']",
  },
  {
    code: `menu = [
    {"name": "Idli", "category": "Breakfast"},
    {"name": "Egg Curry", "category": "Lunch"},
    {"name": "Dal Rice", "category": "Lunch"},
    {"name": "Paneer Roll", "category": "Snacks"},
    {"name": "Chicken Curry", "category": "Dinner"}
]
categories = {item["category"] for item in menu}
print(sorted(categories))`,
    output: "['Breakfast', 'Dinner', 'Lunch', 'Snacks']",
  },
  {
    code: `menu = [
    {"name": "Idli", "is_veg": True, "price": 25},
    {"name": "Egg Curry", "is_veg": False, "price": 55},
    {"name": "Dal Rice", "is_veg": True, "price": 45},
    {"name": "Paneer Roll", "is_veg": True, "price": 40},
    {"name": "Chicken Curry", "is_veg": False, "price": 80}
]
veg_prices = {item["name"]: item["price"] for item in menu if item["is_veg"]}
print(veg_prices)`,
    output: "{'Idli': 25, 'Dal Rice': 45, 'Paneer Roll': 40}",
  },
  {
    code: `menu = [
    {"name": "Idli", "category": "Breakfast", "is_veg": True, "price": 25},
    {"name": "Egg Curry", "category": "Lunch", "is_veg": False, "price": 55},
    {"name": "Dal Rice", "category": "Lunch", "is_veg": True, "price": 45},
    {"name": "Paneer Roll", "category": "Snacks", "is_veg": True, "price": 40},
    {"name": "Chicken Curry", "category": "Dinner", "is_veg": False, "price": 80}
]
veg_names = [item["name"] for item in menu if item["is_veg"]]
veg_categories = {item["category"] for item in menu if item["is_veg"]}
veg_prices = {item["name"]: item["price"] for item in menu if item["is_veg"]}
print(veg_names)
print(sorted(veg_categories))
print(veg_prices)`,
    output: "['Idli', 'Dal Rice', 'Paneer Roll']\n['Breakfast', 'Lunch', 'Snacks']\n{'Idli': 25, 'Dal Rice': 45, 'Paneer Roll': 40}",
  },
];

for (const [index, exercise] of exercises.entries()) {
  const solution = solutions[index];

  assert.ok(
    validateSource(exercise.validation, solution.code),
    `${exercise.id}: source validation failed`,
  );

  assert.equal(
    solution.output,
    exercise.validation.expectedOutput,
    `${exercise.id}: expected output mismatch`,
  );

  const result = spawnSync("python", ["-c", solution.code], {
    encoding: "utf8",
  });

  assert.equal(
    result.status,
    0,
    `${exercise.id}: Python execution failed: ${result.stderr}`,
  );

  assert.equal(
  result.stdout.trim().replace(/\r\n/g, "\n"),
  solution.output.replace(/\r\n/g, "\n"),
  `${exercise.id}: actual Python output mismatch`,
);

  console.log(`PASS: ${exercise.title}`);
}

console.log("\nAll four Python exercise tests passed.");
