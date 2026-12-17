import type { DSACategoryId, Problem } from '../../types/dsa';
import { ARRAYS_AND_SLIDING_WINDOW_PROBLEMS } from './arraysAndSlidingWindow';
import { STACK_BS_LINKEDLIST_PROBLEMS } from './stackBinarySearchLinkedList';
import { TREES_TRIES_HEAP_PROBLEMS } from './treesTriesHeap';
import { BACKTRACKING_AND_GRAPHS_PROBLEMS } from './backtrackingAndGraphs';
import { DP_GREEDY_INTERVALS_BITS_PROBLEMS } from './dpGreedyIntervalsBits';

export const PROBLEMS: Problem[] = [
  ...ARRAYS_AND_SLIDING_WINDOW_PROBLEMS,
  ...STACK_BS_LINKEDLIST_PROBLEMS,
  ...TREES_TRIES_HEAP_PROBLEMS,
  ...BACKTRACKING_AND_GRAPHS_PROBLEMS,
  ...DP_GREEDY_INTERVALS_BITS_PROBLEMS,
];

export const PROBLEM_BY_SLUG: Record<string, Problem> = Object.fromEntries(
  PROBLEMS.map((p) => [p.slug, p])
);

export function getProblemsByCategory(categoryId: DSACategoryId): Problem[] {
  return PROBLEMS.filter((p) => p.category === categoryId);
}
