import {
  level1Guess,
  level1Start,
  level2Choose,
  level2Start,
  level3Check,
  level3Start,
  level4Complete,
  level4Start,
  level5Check,
  level5Start,
  resetSession,
} from './gameEngine';
import { runExerciseInPyodide } from './pybeRunner';

export const api = {
  resetSession: async () => resetSession(),
  level1Start,
  level1Guess,
  level2Start,
  level2Choose,
  level3Start,
  level3Check,
  level4Start,
  level4Complete,
  level5Start,
  level5Check,
  executePython: (code, level = null, check = true) =>
    runExerciseInPyodide(level, code, check),
};
