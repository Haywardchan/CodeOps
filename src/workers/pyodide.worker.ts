import { PYTHON_HARNESS_CODE } from '../python/harnessCore';

let pyodide: any = null;
let initPromise: Promise<any> | null = null;

async function ensurePyodide() {
  if (pyodide) return pyodide;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const pyodideUrl = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.mjs';
    const mod = await import(/* @vite-ignore */ pyodideUrl);
    const instance = await mod.loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/',
    });
    await instance.runPythonAsync(PYTHON_HARNESS_CODE);
    pyodide = instance;
    self.postMessage({ type: 'READY' });
    return instance;
  })();

  return initPromise;
}

// Start warming up Pyodide immediately on worker load
ensurePyodide().catch((err) => {
  self.postMessage({
    type: 'INIT_ERROR',
    error: err instanceof Error ? err.message : String(err),
  });
});

self.onmessage = async (event: MessageEvent) => {
  const { id, action, payload } = event.data as {
    id: string;
    action: 'RUN_TESTS' | 'VALIDATE_STEP' | 'TRACE_EXECUTION' | 'TRACE_SANDBOX' | 'RUN_RAW';
    payload: any;
  };

  try {
    const py = await ensurePyodide();

    if (action === 'RUN_TESTS') {
      py.globals.set('_af_code', payload.userCode);
      py.globals.set('_af_payload', JSON.stringify({
        runnerConfig: payload.runnerConfig,
        testCases: payload.testCases,
      }));
      const resJson = await py.runPythonAsync('run_test_suite(_af_code, _af_payload)');
      self.postMessage({ id, ok: true, data: JSON.parse(resJson) });
    } else if (action === 'VALIDATE_STEP') {
      py.globals.set('_af_payload', JSON.stringify(payload));
      const resJson = await py.runPythonAsync('validate_guided_step(_af_payload)');
      self.postMessage({ id, ok: true, data: JSON.parse(resJson) });
    } else if (action === 'TRACE_EXECUTION') {
      py.globals.set('_af_code', payload.userCode);
      py.globals.set('_af_payload', JSON.stringify({
        runnerConfig: payload.runnerConfig,
        testCase: payload.testCase,
        visualConfig: payload.visualConfig,
        maxSteps: payload.maxSteps ?? 280,
      }));
      const resJson = await py.runPythonAsync('trace_execution(_af_code, _af_payload)');
      self.postMessage({ id, ok: true, data: JSON.parse(resJson) });
    } else if (action === 'TRACE_SANDBOX') {
      py.globals.set('_af_code', payload.userCode);
      py.globals.set('_af_vcfg', JSON.stringify(payload.visualConfig ?? {}));
      const resJson = await py.runPythonAsync('trace_sandbox(_af_code, _af_vcfg)');
      self.postMessage({ id, ok: true, data: JSON.parse(resJson) });
    } else if (action === 'RUN_RAW') {
      py.globals.set('_af_code', payload.code);
      const resJson = await py.runPythonAsync('run_raw_snippet(_af_code)');
      self.postMessage({ id, ok: true, data: JSON.parse(resJson) });
    }
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
