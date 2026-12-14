// ─── The Memory Museum · Story Adventure Types ──────────────────────────────

export type SceneId =
  | 'welcome'
  | 'explorer_setup'
  | 'entrance'
  | 'museum_interior'
  | 'strange_notebook'
  | 'two_names_investigation'
  | 'notebook_mutation'
  | 'shared_notebook'
  | 'photocopy_mystery'
  | 'hidden_pages'
  | 'reassignment_chamber'
  | 'moving_nametag'
  | 'final_investigation'
  | 'discovery_board';

export type MysteryId = 'two_names' | 'reassignment';

export interface ExplorerAvatar {
  id: string;
  name: string;
  title: string;
  tagline: string;
  fullImage: string;
  cardImage?: string;
  portraitImage: string;
  accentColor: string;
}

export interface ExplorerProfile {
  name: string;
  avatarId: string;
  avatarTitle: string;
  avatarImage: string;
}

export interface StoryProgress {
  currentScene: SceneId;
  unlockedScenes: SceneId[];
  completedMysteries: MysteryId[];
  learnerName: string;
  explorerProfile?: ExplorerProfile;
  hasCompletedSetup?: boolean;
  soundEnabled: boolean;
}

export interface DialogueBeat {
  speaker: 'Mira' | 'Learner';
  text: string;
  mood?: 'welcoming' | 'explaining' | 'mysterious' | 'excited' | 'puzzled';
  ctaText?: string;
}

export interface PythonEvidence {
  id: string;
  title: string;
  code: string;
  verifiedOutput: string;
  explanation: string[];
  memoryMap?: {
    variableName: string;
    objectType: string;
    value: string;
    aliases?: string[];
    secondaryVar?: {
      variableName: string;
      objectType: string;
      value: string;
    };
    note?: string;
  };
}

export interface StoryPrediction {
  id: string;
  prompt: string;
  options: {
    id: string;
    label: string;
    isCorrect?: boolean;
  }[];
  explanation: string;
}
