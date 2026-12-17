import type {
  ProblemTestCase,
  RunnerConfig,
  RunTestsResponse,
  TraceExecutionResponse,
  ValidateStepResponse,
  VisualConfig,
} from '../types/dsa';

export type EngineStatus = 'loading' | 'ready' | 'running' | 'error';

type StatusListener = (status: EngineStatus, detail?: string) => void;

interface PendingCall {
  resolve: (value: any) => void;
  reject: (reason: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

class PythonEngineClient {
  private worker: Worker | null = null;
  private status: EngineStatus = 'loading';
  private statusDetail = 'Initializing Python 3.12 WASM...';
  private listeners = new Set<StatusListener>();
  private pending = new Map<string, PendingCall>();
  private readyPromise: Promise<void> | null = null;
  private resolveReady: (() => void) | null = null;
  private reqCounter = 0;

  constructor() {
    if (typeof window !== 'undefined' && typeof Worker !== 'undefined') {
      this.spawnWorker();
    }
  }

  private setStatus(status: EngineStatus, detail?: string) {
    this.status = status;
    this.statusDetail = detail ?? '';
    for (const listener of this.listeners) {
      listener(status, detail);
    }
  }

  private spawnWorker() {
    if (this.worker) {
      this.worker.terminate();
    }
    this.setStatus('loading', 'Loading Python 3.12 WASM...');
    this.readyPromise = new Promise<void>((res) => {
      this.resolveReady = res;
    });

    const w = new Worker(new URL('../workers/pyodide.worker.ts', import.meta.url), {
      type: 'module',
    });

    w.onmessage = (event: MessageEvent) => {
      const msg = event.data;
      if (msg.type === 'READY') {
        this.setStatus('ready', 'Python 3.12 Ready');
        this.resolveReady?.();
        return;
      }
      if (msg.type === 'INIT_ERROR') {
        this.setStatus('error', msg.error || 'Failed to load Pyodide');
        return;
      }
      const { id, ok, data, error } = msg;
      const entry = this.pending.get(id);
      if (!entry) return;
      clearTimeout(entry.timer);
      this.pending.delete(id);
      if (this.pending.size === 0) {
        this.setStatus('ready', 'Python 3.12 Ready');
      }
      if (ok) {
        entry.resolve(data);
      } else {
        entry.reject(new Error(error || 'Python worker execution failed'));
      }
    };

    w.onerror = (err) => {
      this.setStatus('error', err.message || 'Worker error');
    };

    this.worker = w;
  }

  public subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status, this.statusDetail);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getStatus(): EngineStatus {
    return this.status;
  }

  private async callWorker<T>(action: string, payload: unknown, timeoutMs = 8000): Promise<T> {
    if (!this.worker) {
      this.spawnWorker();
    }
    if (this.readyPromise) {
      await this.readyPromise;
    }

    const id = `req_${++this.reqCounter}`;
    this.setStatus('running', 'Executing Python...');

    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.spawnWorker();
        reject(
          new Error(
            'Execution timed out (8s) — check for an infinite while-loop or unbounded recursion.'
          )
        );
      }, timeoutMs);

      this.pending.set(id, { resolve, reject, timer });
      this.worker!.postMessage({ id, action, payload });
    });
  }

  public runTests(
    userCode: string,
    runnerConfig: RunnerConfig,
    testCases: ProblemTestCase[]
  ): Promise<RunTestsResponse> {
    return this.callWorker<RunTestsResponse>('RUN_TESTS', {
      userCode,
      runnerConfig,
      testCases,
    });
  }

  public validateStep(payload: {
    functionHeader: string;
    previousStepsCodes: string[];
    userStepCode: string;
    remainingStepsCodes: string[];
    targetIndentSpaces: number;
    canonicalStepCode: string;
    runnerConfig: RunnerConfig;
    testCases: ProblemTestCase[];
  }): Promise<ValidateStepResponse> {
    return this.callWorker<ValidateStepResponse>('VALIDATE_STEP', payload);
  }

  public traceExecution(
    userCode: string,
    runnerConfig: RunnerConfig,
    testCase: ProblemTestCase,
    visualConfig: VisualConfig
  ): Promise<TraceExecutionResponse> {
    return this.callWorker<TraceExecutionResponse>('TRACE_EXECUTION', {
      userCode,
      runnerConfig,
      testCase,
      visualConfig,
      maxSteps: 280,
    });
  }

  public traceSandbox(
    userCode: string,
    visualConfig: Partial<VisualConfig> = {}
  ): Promise<TraceExecutionResponse> {
    return this.callWorker<TraceExecutionResponse>('TRACE_SANDBOX', {
      userCode,
      visualConfig,
    });
  }

  public runRaw(code: string): Promise<{ ok: boolean; stdout?: string; error?: string }> {
    return this.callWorker('RUN_RAW', { code });
  }
}

export const pythonEngine = new PythonEngineClient();
