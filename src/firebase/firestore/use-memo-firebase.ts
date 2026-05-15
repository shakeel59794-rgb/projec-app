
'use client';

import { useRef } from 'react';

/**
 * A custom hook to memoize Firebase references and queries.
 * Unlike React's useMemo, this is specifically designed to handle 
 * stable dependency checks for Firestore objects.
 */
export function useMemoFirebase<T>(factory: () => T, deps: any[]): T {
  const ref = useRef<T>(null);
  const depsRef = useRef<any[]>(null);

  if (!depsRef.current || !areDepsEqual(depsRef.current, deps)) {
    ref.current = factory();
    depsRef.current = deps;
  }

  return ref.current!;
}

function areDepsEqual(a: any[], b: any[]) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}
