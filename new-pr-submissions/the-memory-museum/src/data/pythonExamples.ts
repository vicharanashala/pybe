import type { PythonEvidence } from '../types';

export const PYTHON_EVIDENCE: Record<string, PythonEvidence> = {
  aliasingNotebook: {
    id: 'aliasingNotebook',
    title: 'The Shared Notebook Evidence',
    code: 'first = [10, 20, 30]\nsecond = first\n\nfirst.append(40)\n\nprint("first:", first)\nprint("second:", second)',
    verifiedOutput: 'first: [10, 20, 30, 40]\nsecond: [10, 20, 30, 40]',
    explanation: [
      'first = [10, 20, 30] creates a list object in memory and pins the name tag first to it.',
      'second = first attaches a second name tag to the very same list object.',
      'first.append(40) writes directly into that single shared list (mutation).',
      'Inspecting second shows [10, 20, 30, 40] because both names point to the same object in memory.',
    ],
    memoryMap: {
      variableName: 'first',
      aliases: ['second'],
      objectType: 'LIST OBJECT (MUTABLE)',
      value: '[10, 20, 30, 40]',
      note: 'Both variable names refer to the exact same list object in memory.',
    },
  },

  shallowCopyEvidence: {
    id: 'shallowCopyEvidence',
    title: 'The Photocopier Archive Evidence',
    code: 'original = [[1, 2], [3, 4]]\ncopied = original.copy()\n\ncopied[0].append(99)\n\nprint("original:", original)\nprint("copied:  ", copied)',
    verifiedOutput: 'original: [[1, 2, 99], [3, 4]]\ncopied:   [[1, 2, 99], [3, 4]]',
    explanation: [
      'original.copy() creates a new outer list container (a shallow copy).',
      'The inner nested lists [1, 2] and [3, 4] are NOT duplicated.',
      'Both outer lists reference the exact same inner list at index 0.',
      'Modifying copied[0].append(99) changes that shared inner list directly.',
    ],
    memoryMap: {
      variableName: 'original',
      objectType: 'OUTER LIST OBJECT',
      value: '[[1, 2, 99], [3, 4]]',
      secondaryVar: {
        variableName: 'copied',
        objectType: 'OUTER LIST OBJECT (SHALLOW COPY)',
        value: '[[1, 2, 99], [3, 4]]',
      },
      note: 'The outer containers are separate, but their nested inner list references are shared.',
    },
  },

  reassignmentEvidence: {
    id: 'reassignmentEvidence',
    title: 'The Moving Name Tag Evidence',
    code: 'a = [10, 20]\nb = a\n\na = [100, 200]\n\nprint("a:", a)\nprint("b:", b)',
    verifiedOutput: 'a: [100, 200]\nb: [10, 20]',
    explanation: [
      'a = [10, 20] creates a list object on Pedestal 1 and points a to it.',
      'b = a attaches the name tag b to the same list on Pedestal 1.',
      'a = [100, 200] is REASSIGNMENT: it detaches tag a and moves it to a brand-new list object on Pedestal 2.',
      'The original list on Pedestal 1 was untouched; tag b still points to [10, 20].',
    ],
    memoryMap: {
      variableName: 'a',
      objectType: 'NEW LIST OBJECT (PEDESTAL 2)',
      value: '[100, 200]',
      secondaryVar: {
        variableName: 'b',
        objectType: 'ORIGINAL LIST OBJECT (PEDESTAL 1)',
        value: '[10, 20]',
      },
      note: 'Reassignment moves where the variable name tag points; it does not alter the original object.',
    },
  },

  mutationEvidence: {
    id: 'mutationEvidence',
    title: 'In-Place Mutation Comparison Evidence',
    code: 'a = [10, 20]\nb = a\n\na.append(30)\n\nprint("a:", a)\nprint("b:", b)',
    verifiedOutput: 'a: [10, 20, 30]\nb: [10, 20, 30]',
    explanation: [
      'a and b both refer to the same list object [10, 20].',
      'a.append(30) modifies the object directly in memory without moving any name tags.',
      'Both names continue to point to the modified list [10, 20, 30].',
    ],
    memoryMap: {
      variableName: 'a',
      aliases: ['b'],
      objectType: 'LIST OBJECT (MUTATED IN PLACE)',
      value: '[10, 20, 30]',
      note: 'Mutation changes the object in place; the name tags never moved.',
    },
  },
};
