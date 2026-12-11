/* eslint-disable no-restricted-globals */

/**
 * Isolated Web Worker for candidate JavaScript assessment execution.
 * Blocks network/worker APIs and runs candidate code inside strict-mode scope.
 */
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;

  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    return a.every((item, idx) => deepEqual(item, b[idx]));
  }

  if (typeof a === 'object') {
    const keysA = Object.keys(a).sort();
    const keysB = Object.keys(b).sort();
    if (!deepEqual(keysA, keysB)) return false;
    return keysA.every((key) => deepEqual(a[key], b[key]));
  }

  return false;
}

self.onmessage = (event) => {
  const { code, entryFunctionName, testCases } = event.data;
  const startTime = performance.now();

  try {
    if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(entryFunctionName)) {
      throw new Error('Invalid entry function name.');
    }

    // Shadow worker network/storage/global APIs so candidate code cannot access them
    const sandboxFactory = new Function(
      'fetch',
      'XMLHttpRequest',
      'WebSocket',
      'importScripts',
      'indexedDB',
      'EventSource',
      'BroadcastChannel',
      'caches',
      'navigator',
      'self',
      'globalThis',
      'postMessage',
      `"use strict";\n${code}\nreturn typeof ${entryFunctionName} === "function" ? ${entryFunctionName} : null;`
    );

    const fn = sandboxFactory(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined
    );

    if (typeof fn !== 'function') {
      self.postMessage({
        passed: 0,
        total: testCases.length,
        executionTimeMs: Math.round(performance.now() - startTime),
        timedOut: false,
        runtimeError: `Function "${entryFunctionName}" was not found. Keep the starter function signature intact.`,
        details: [],
      });
      return;
    }

    const details = testCases.map((tc) => {
      try {
        const clonedArgs = JSON.parse(JSON.stringify(tc.args || []));
        const actual = fn(...clonedArgs);
        const passed = deepEqual(actual, tc.expectedOutput);
        return {
          name: tc.name,
          passed,
          actual: actual === undefined ? 'undefined' : actual,
          expected: tc.expectedOutput,
        };
      } catch (err) {
        return {
          name: tc.name,
          passed: false,
          actual: null,
          expected: tc.expectedOutput,
          error: err.message,
        };
      }
    });

    const passedCount = details.filter((d) => d.passed).length;

    self.postMessage({
      passed: passedCount,
      total: testCases.length,
      executionTimeMs: Math.round(performance.now() - startTime),
      timedOut: false,
      runtimeError: '',
      details,
    });
  } catch (err) {
    self.postMessage({
      passed: 0,
      total: testCases.length,
      executionTimeMs: Math.round(performance.now() - startTime),
      timedOut: false,
      runtimeError: err.message || 'Syntax or runtime error.',
      details: [],
    });
  }
};
