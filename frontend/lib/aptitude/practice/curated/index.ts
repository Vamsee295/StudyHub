// Registry of curated question sets, keyed "course/lesson". A lesson listed here uses these questions instead of the
// older generated or bulk-authored set; the old sets stay in the code (archived) until every lesson is rebuilt.
import type { CuratedQ } from "./types";
import { balancedParentheses, expressionEvaluation, monotonicStack, stackBasics } from "./dsa-stack";
import { analyzingTime, bigO, problemSolving, spaceComplexity } from "./dsa-fundamentals";
import { arraysMemory, prefixSlidingKadane, searching, sorting, twoPointers, twoSum } from "./dsa-arrays";
import { fastSlowPointers, linkedListBasics, mergeSortedLists, palindromesAnagrams, reverseLinkedList, slidingWindowStrings, stringsInJava } from "./dsa-strings-lists";
import { hashingPatterns, howHashMapWorks, prefixSumHashing } from "./dsa-hashing";
import { binarySearchTrees, binaryTreeTraversals, classicTreeProblems, levelOrderTraversal } from "./dsa-trees";
import { heapBasics, mergeKHeapSort, priorityQueueTopK } from "./dsa-heaps";
import { bfsAndDfs, dijkstraShortestPath, graphRepresentation, topologicalSort, unionFindMst } from "./dsa-graphs";
import { combinationSumNQueens, recursionFundamentals, subsetsPermutations } from "./dsa-recursion";
import { dpIntroduction, knapsack01, longestIncreasingSubsequence, oneDimensionalDp, twoDimensionalDp } from "./dsa-dp";
import { dequeSlidingWindow, queueBasics, queueUsingStacks } from "./dsa-queue";

export const CURATED: Record<string, CuratedQ[]> = {
  "dsa/two-sum-lesson": twoSum,
  "dsa/arrays-lesson-2": arraysMemory,
  "dsa/arrays-lesson-3": searching,
  "dsa/arrays-lesson-4": twoPointers,
  "dsa/arrays-lesson-5": sorting,
  "dsa/arrays-lesson-6": prefixSlidingKadane,
  "dsa/big-o-notation": bigO,
  "dsa/analyzing-time-complexity": analyzingTime,
  "dsa/space-complexity": spaceComplexity,
  "dsa/problem-solving-framework": problemSolving,
  "dsa/stack-basics": stackBasics,
  "dsa/balanced-parentheses": balancedParentheses,
  "dsa/monotonic-stack": monotonicStack,
  "dsa/expression-evaluation": expressionEvaluation,
  "dsa/queue-basics-circular-queue": queueBasics,
  "dsa/deque-sliding-window-maximum": dequeSlidingWindow,
  "dsa/queue-using-stacks": queueUsingStacks,
  "dsa/strings-in-java": stringsInJava,
  "dsa/palindromes-and-anagrams": palindromesAnagrams,
  "dsa/sliding-window-on-strings": slidingWindowStrings,
  "dsa/linked-list-basics": linkedListBasics,
  "dsa/reverse-a-linked-list": reverseLinkedList,
  "dsa/fast-and-slow-pointers": fastSlowPointers,
  "dsa/merge-sorted-lists": mergeSortedLists,
  "dsa/how-hashmap-works": howHashMapWorks,
  "dsa/hashing-patterns": hashingPatterns,
  "dsa/prefix-sum-with-hashmap": prefixSumHashing,
  "dsa/binary-tree-traversals": binaryTreeTraversals,
  "dsa/level-order-traversal": levelOrderTraversal,
  "dsa/binary-search-trees": binarySearchTrees,
  "dsa/classic-tree-problems": classicTreeProblems,
  "dsa/heap-basics": heapBasics,
  "dsa/priority-queue-top-k": priorityQueueTopK,
  "dsa/merge-k-sorted-and-heap-sort": mergeKHeapSort,
  "dsa/graph-representation": graphRepresentation,
  "dsa/bfs-and-dfs": bfsAndDfs,
  "dsa/topological-sort": topologicalSort,
  "dsa/dijkstra-shortest-path": dijkstraShortestPath,
  "dsa/union-find-and-mst": unionFindMst,
  "dsa/recursion-fundamentals": recursionFundamentals,
  "dsa/subsets-and-permutations": subsetsPermutations,
  "dsa/combination-sum-and-n-queens": combinationSumNQueens,
  "dsa/dp-introduction": dpIntroduction,
  "dsa/one-dimensional-dp": oneDimensionalDp,
  "dsa/knapsack-01": knapsack01,
  "dsa/two-dimensional-dp": twoDimensionalDp,
  "dsa/longest-increasing-subsequence": longestIncreasingSubsequence,
};
