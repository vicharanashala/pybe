export const PROGRESS_STORAGE_KEY = "python-concurrency-playground:v3";

export function defaultProgress() {
  return { completedChapters: [], currentChapter: 1, xp: 0, quizPassed: [], badges: [], missionClears: [], missionBestScores: {} };
}

export function loadStoredProgress(chapterCount = 10) {
  try {
    let raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      const legacy = localStorage.getItem("python-concurrency-playground:v2");
      if (!legacy) return defaultProgress();
      raw = legacy;
    }
    const saved = JSON.parse(raw);
    const completed = Array.isArray(saved.completedChapters) ? saved.completedChapters : [];
    return {
      completedChapters: [...new Set(completed)].filter(n => Number.isInteger(n) && n >= 1 && n <= chapterCount).sort((a,b)=>a-b),
      currentChapter: Number.isInteger(saved.currentChapter) && saved.currentChapter >= 1 && saved.currentChapter <= chapterCount ? saved.currentChapter : 1,
      xp: Number.isFinite(saved.xp) ? Math.max(0, saved.xp) : completed.length * 100,
      quizPassed: Array.isArray(saved.quizPassed) ? [...new Set(saved.quizPassed)].filter(n => Number.isInteger(n) && n >= 1 && n <= chapterCount) : [],
      badges: Array.isArray(saved.badges) ? saved.badges : [],
      missionClears: Array.isArray(saved.missionClears) ? [...new Set(saved.missionClears)].filter(n => Number.isInteger(n) && n >= 1 && n <= chapterCount) : [],
      missionBestScores: saved.missionBestScores && typeof saved.missionBestScores === "object" ? saved.missionBestScores : {}
    };
  } catch (error) {
    console.warn("Could not read saved progress; starting clean.", error);
    return defaultProgress();
  }
}

export function saveStoredProgress(progress) {
  try { localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress)); return true; }
  catch (error) { console.warn("Could not save course progress.", error); return false; }
}
