export type DSACategoryId =
  | 'arrays-hashing'
  | 'two-pointers'
  | 'sliding-window'
  | 'stack'
  | 'binary-search'
  | 'linked-list'
  | 'trees'
  | 'tries'
  | 'heap'
  | 'backtracking'
  | 'graphs'
  | 'advanced-graphs'
  | 'union-find'
  | 'dp-1d'
  | 'dp-2d'
  | 'greedy'
  | 'intervals-prefix'
  | 'bit-math';

export interface DSACategory {
  id: DSACategoryId;
  title: string;
  shortTitle: string;
  tier: number;
  prerequisites: DSACategoryId[];
  summary: string;
  keyMentalModel: string;
  recognitionTriggers: string[];
  typicalComplexity: string;
}

export interface GuidedStep {
  id: string;
  title: string;
  explanation: string;
  askPrompt: string;
  hintNudge: string;
  skeletonCode: string;
  canonicalCode: string;
}

export type ArgType =
  | 'raw'
  | 'ListNode'
  | 'ListNodeCycle'
  | 'ListNodeArray'
  | 'TreeNode'
  | 'GraphNode';

export type ReturnType =
  | 'raw'
  | 'ListNode'
  | 'TreeNode'
  | 'GraphNode'
  | 'inPlaceArg0'
  | 'unorderedList'
  | 'unorderedNestedList'
  | 'codecTree';

export interface RunnerConfig {
  mode: 'function' | 'class';
  entryName: string;
  argTypes?: ArgType[];
  returnType?: ReturnType;
}

export interface ProblemTestCase {
  id: string;
  label: string;
  args: unknown[];
  expected: unknown;
}

export interface UmpireGuide {
  understand: string[];
  match: string;
  plan: string[];
  reviewEdgeCases: string[];
  timeComplexity: string;
  spaceComplexity: string;
  complexityQuizChoices: string[];
  complexityExplanation: string;
}

export interface VisualConfig {
  primaryRenderer:
    | 'array'
    | 'array-bars'
    | 'grid-2d'
    | 'linked-list'
    | 'tree'
    | 'graph'
    | 'heap'
    | 'stack'
    | 'bits';
  arrayBarVars?: string[];
  heapVars?: string[];
  pointerVars?: string[];
  showBits?: boolean;
  note?: string;
}

export interface Problem {
  slug: string;
  leetcodeId: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: DSACategoryId;
  templateId: string;
  summary: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  starterCode: string;
  functionHeader: string;
  guidedSteps: GuidedStep[];
  testCases: ProblemTestCase[];
  runnerConfig: RunnerConfig;
  umpire: UmpireGuide;
  visualConfig: VisualConfig;
}

export function getCanonicalSolution(problem: Problem): string {
  return `${problem.functionHeader}\n${problem.guidedSteps
    .map((s) => s.canonicalCode)
    .join('\n')}`;
}

export interface PatternTemplate {
  id: string;
  category: DSACategoryId;
  title: string;
  summary: string;
  whenToUse: string[];
  pitfalls: string[];
  timeComplexity: string;
  spaceComplexity: string;
  fullCode: string;
  drillCodeWithPlaceholders: string;
  drillBlanks: {
    token: string;
    answer: string;
    acceptableVariants?: string[];
    hint: string;
  }[];
  verificationSnippet: string;
}

export type SerializedStructure =
  | { kind: 'array'; name: string; items: unknown[]; asBars?: boolean }
  | { kind: 'hashmap'; name: string; entries: { key: string; value: string }[] }
  | { kind: 'hashset'; name: string; items: string[] }
  | { kind: 'stack' | 'deque'; name: string; items: string[] }
  | { kind: 'heap'; name: string; items: unknown[] }
  | { kind: 'grid-2d'; name: string; rows: unknown[][]; activeCell?: [number, number] }
  | {
      kind: 'linked-list';
      name: string;
      nodes: { id: string; val: string }[];
      edges: { from: string; to: string; isCycle?: boolean }[];
      pointers: Record<string, string>;
    }
  | {
      kind: 'tree';
      name: string;
      nodes: {
        id: string;
        val: string;
        left?: string | null;
        right?: string | null;
        children?: Record<string, string>;
      }[];
      rootId: string;
      pointers: Record<string, string>;
    }
  | {
      kind: 'graph';
      name: string;
      vertices: string[];
      edges: { from: string; to: string; weight?: string; directed?: boolean }[];
      visited: string[];
      active?: string | null;
      badges?: Record<string, string>;
      groups?: Record<string, number>;
    }
  | { kind: 'bits'; registers: { name: string; intVal: number; binary: string }[] }
  | { kind: 'scalars'; entries: { name: string; value: string }[] };

export interface TraceStep {
  stepIndex: number;
  line: number;
  event: 'call' | 'line' | 'return';
  funcName: string;
  narration: string;
  callStack: { func: string; args: string }[];
  pointers: Record<string, number>;
  structures: SerializedStructure[];
  returnValue?: string;
  stdout: string;
}

export interface TestCaseResult {
  id: string;
  label: string;
  passed: boolean;
  actual?: unknown;
  expected?: unknown;
  error?: string;
  stdout?: string;
}

export interface RunTestsResponse {
  allPassed: boolean;
  results: TestCaseResult[];
  compileError?: string;
}

export interface ValidateStepResponse {
  passed: boolean;
  assembledCode: string;
  results: TestCaseResult[];
  error?: string;
}

export interface TraceExecutionResponse {
  steps: TraceStep[];
  error?: string;
  truncated?: boolean;
}
