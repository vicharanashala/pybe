// Pure mapping between PyBe catalog concept IDs and the verified 54-bug bank tags.
// Single source of truth for Productive Failure entry links on #concept/:id.

export const BUG_HUNTER_STUDY_ID = "story-e7b0d8a9fe8d0365";

export const CONCEPT_TO_BUG_TAGS = {
  variables: ["variables"],
  arithmetic: ["arithmetic", "integer division"],
  comparison: ["comparisons", "logic"],
  conditionals: ["conditionals", "logic"],
  for: ["loops"],
  while: ["loops"],
  control: ["control flow"],
  truthiness: ["logic", "comparisons"],
  strings: ["strings"],
  indexing: ["slicing"],
  lists: ["lists"],
  dictionaries: ["dictionaries"],
  functions: ["functions", "function calls"],
};

const DIFFICULTY_RANK = { Beginner: 0, Explorer: 1, Builder: 2 };

export function bugTagsForConcept(conceptId) {
  const key = typeof conceptId === "string" ? conceptId.trim().toLowerCase() : "";
  return CONCEPT_TO_BUG_TAGS[key] ? [...CONCEPT_TO_BUG_TAGS[key]] : [];
}

export function normalizeBugEntry(challenge) {
  return {
    id: challenge._id ?? challenge.id,
    title: challenge.title,
    difficulty: challenge.difficulty || "Beginner",
    concepts: Array.isArray(challenge.concepts)
      ? challenge.concepts.map((c) => String(c).toLowerCase())
      : [],
  };
}

export function matchBugsForConcept(conceptId, challenges = []) {
  const tags = new Set(bugTagsForConcept(conceptId));
  if (tags.size === 0) return [];
  return challenges
    .map(normalizeBugEntry)
    .filter((bug) => bug.id && bug.concepts.some((tag) => tags.has(tag)))
    .sort((a, b) => {
      const rankDiff = (DIFFICULTY_RANK[a.difficulty] ?? 9) - (DIFFICULTY_RANK[b.difficulty] ?? 9);
      if (rankDiff !== 0) return rankDiff;
      return String(a.title).localeCompare(String(b.title));
    });
}
