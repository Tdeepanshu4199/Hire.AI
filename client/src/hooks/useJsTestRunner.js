import { useCallback, useEffect, useRef, useState } from 'react';

const EXECUTION_TIMEOUT_MS = 2000;

export function useJsTestRunner() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const workerRef = useRef(null);
  const timerRef = useRef(null);

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  useEffect(() => () => cleanup(), [cleanup]);

  const runTests = useCallback(
    ({ code, entryFunctionName, testCases }) =>
      new Promise((resolve) => {
        cleanup();
        setRunning(true);

        const worker = new Worker(
          new URL('../workers/jsTestWorker.js', import.meta.url),
          { type: 'module' }
        );
        workerRef.current = worker;

        timerRef.current = setTimeout(() => {
          cleanup();
          const timeoutResult = {
            passed: 0,
            total: testCases.length,
            executionTimeMs: EXECUTION_TIMEOUT_MS,
            timedOut: true,
            runtimeError: `Execution terminated after ${EXECUTION_TIMEOUT_MS}ms timeout (possible infinite loop).`,
            details: [],
          };
          setResult(timeoutResult);
          setRunning(false);
          resolve(timeoutResult);
        }, EXECUTION_TIMEOUT_MS);

        worker.onmessage = (e) => {
          cleanup();
          setResult(e.data);
          setRunning(false);
          resolve(e.data);
        };

        worker.onerror = (err) => {
          cleanup();
          const errResult = {
            passed: 0,
            total: testCases.length,
            executionTimeMs: 0,
            timedOut: false,
            runtimeError: err.message || 'Worker execution failed.',
            details: [],
          };
          setResult(errResult);
          setRunning(false);
          resolve(errResult);
        };

        worker.postMessage({ code, entryFunctionName, testCases });
      }),
    [cleanup]
  );

  return { running, result, setResult, runTests };
}
