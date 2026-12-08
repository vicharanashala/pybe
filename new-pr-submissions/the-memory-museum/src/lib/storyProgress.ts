import type { StoryProgress, SceneId, ExplorerProfile } from '../types';
import { resetQuizOrder } from './quizShuffler';

const STORY_STORAGE_KEY = 'memory-museum-story-v1';

export const initialStoryProgress: StoryProgress = {
  currentScene: 'welcome',
  unlockedScenes: ['welcome'],
  completedMysteries: [],
  learnerName: '',
  hasCompletedSetup: false,
  soundEnabled: false,
};

export function loadStoryProgress(): StoryProgress {
  try {
    const raw = localStorage.getItem(STORY_STORAGE_KEY);
    if (!raw) return initialStoryProgress;
    const parsed = JSON.parse(raw) as Partial<StoryProgress>;
    return {
      ...initialStoryProgress,
      ...parsed,
      currentScene: parsed.currentScene ?? 'welcome',
      unlockedScenes: parsed.unlockedScenes ?? ['welcome'],
      completedMysteries: parsed.completedMysteries ?? [],
      hasCompletedSetup: parsed.hasCompletedSetup ?? Boolean(parsed.learnerName && parsed.explorerProfile),
    };
  } catch {
    return initialStoryProgress;
  }
}

export function saveStoryProgress(progress: StoryProgress): void {
  try {
    localStorage.setItem(STORY_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // LocalStorage quota or privacy mode error handling
  }
}

export function resetStoryProgress(): StoryProgress {
  try {
    localStorage.removeItem(STORY_STORAGE_KEY);
  } catch {
    // Ignore
  }
  resetQuizOrder();
  return initialStoryProgress;
}

export function saveExplorerProfile(
  current: StoryProgress,
  profile: ExplorerProfile,
): StoryProgress {
  const updated: StoryProgress = {
    ...current,
    learnerName: profile.name,
    explorerProfile: profile,
    hasCompletedSetup: true,
  };
  saveStoryProgress(updated);
  return updated;
}

export function unlockAndAdvanceScene(
  current: StoryProgress,
  targetScene: SceneId,
): StoryProgress {
  const nextUnlocked = current.unlockedScenes.includes(targetScene)
    ? current.unlockedScenes
    : [...current.unlockedScenes, targetScene];

  const updated: StoryProgress = {
    ...current,
    currentScene: targetScene,
    unlockedScenes: nextUnlocked,
  };

  saveStoryProgress(updated);
  return updated;
}
