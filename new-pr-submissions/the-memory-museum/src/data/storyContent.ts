import type { SceneId, MysteryId } from '../types';

export interface SceneMeta {
  id: SceneId;
  title: string;
  actTitle: string;
  mysteryId?: MysteryId;
  description: string;
  nextSceneId?: SceneId;
}

export const STORY_SCENES: Record<SceneId, SceneMeta> = {
  welcome: {
    id: 'welcome',
    title: 'The Welcome Screen',
    actTitle: 'Prologue · The Arrival',
    description: 'Arrive at the grand stone archway and meet Mira under the golden twilight.',
    nextSceneId: 'explorer_setup',
  },
  explorer_setup: {
    id: 'explorer_setup',
    title: 'Meet Your Explorer',
    actTitle: 'Prologue · Character Creation',
    description: 'Select your explorer persona and enter your explorer name before stepping inside.',
    nextSceneId: 'entrance',
  },
  entrance: {
    id: 'entrance',
    title: 'The Museum Entrance',
    actTitle: 'Prologue · The Arrival',
    description: 'Arrive at the grand stone archway and meet Mira under the golden twilight.',
    nextSceneId: 'museum_interior',
  },
  museum_interior: {
    id: 'museum_interior',
    title: 'Inside the Museum',
    actTitle: 'Act I · The Grand Rotunda',
    description: 'Step into the sunlit museum interior with Mira and explore the magnificent exhibits.',
    nextSceneId: 'strange_notebook',
  },
  strange_notebook: {
    id: 'strange_notebook',
    title: 'The Strange Notebook',
    actTitle: 'Mystery 1 · The Gallery of Names',
    mysteryId: 'two_names',
    description: 'Inspect the velvet pedestal exhibit where two name tags hang from a single notebook.',
    nextSceneId: 'two_names_investigation',
  },
  two_names_investigation: {
    id: 'two_names_investigation',
    title: 'Investigation: Two Names, One Object',
    actTitle: 'Mystery 1 · The Gallery of Names',
    mysteryId: 'two_names',
    description: 'Run Python evidence to discover what happens when second = first is evaluated.',
    nextSceneId: 'notebook_mutation',
  },
  notebook_mutation: {
    id: 'notebook_mutation',
    title: 'One Notebook, Two Names',
    actTitle: 'Mystery 1 · The Gallery of Names',
    mysteryId: 'two_names',
    description: 'Discover that both labels belong to the very same notebook.',
    nextSceneId: 'shared_notebook',
  },
  shared_notebook: {
    id: 'shared_notebook',
    title: 'The Shared Notebook',
    actTitle: 'Mystery 1 · The Gallery of Names',
    mysteryId: 'two_names',
    description: 'Write a note inside the notebook and observe whether it can be seen from both labels.',
    nextSceneId: 'photocopy_mystery',
  },
  photocopy_mystery: {
    id: 'photocopy_mystery',
    title: 'The Photocopy Mystery',
    actTitle: 'Mystery 1 · The Gallery of Names',
    mysteryId: 'two_names',
    description: 'Use the magical museum photocopier to make an independent .copy() of the notebook.',
    nextSceneId: 'hidden_pages',
  },
  hidden_pages: {
    id: 'hidden_pages',
    title: 'Shared Inner Pages',
    actTitle: 'Mystery 1 · The Gallery of Names',
    mysteryId: 'two_names',
    description: 'Mutate copied[0] and watch original[0] reflect the exact same change.',
    nextSceneId: 'final_investigation',
  },
  final_investigation: {
    id: 'final_investigation',
    title: 'The Notebook Mystery — Final Investigation',
    actTitle: 'Mystery 1 · The Mystery of Two Names',
    mysteryId: 'two_names',
    description: 'Solve the final mystery questions on aliasing, mutation, and shallow copying before entering the Reassignment Chamber.',
    nextSceneId: 'reassignment_chamber',
  },
  reassignment_chamber: {
    id: 'reassignment_chamber',
    title: 'The Reassignment Chamber',
    actTitle: 'Mystery 2 · The Reassignment Chamber',
    mysteryId: 'reassignment',
    description: 'Investigate the visual mystery of the moving name tag, discover reassignment, and test your knowledge.',
    nextSceneId: 'discovery_board',
  },
  moving_nametag: {
    id: 'moving_nametag',
    title: 'The Moving Name Tag',
    actTitle: 'Mystery 2 · The Reassignment Chamber',
    mysteryId: 'reassignment',
    description: 'Investigate the visual mystery of the moving name tag and test your knowledge.',
    nextSceneId: 'discovery_board',
  },
  discovery_board: {
    id: 'discovery_board',
    title: 'The Grand Discovery Board',
    actTitle: 'The Grand Reveal · What You Discovered',
    description: 'Review the underlying Python memory principles connecting your journey.',
  },
};
