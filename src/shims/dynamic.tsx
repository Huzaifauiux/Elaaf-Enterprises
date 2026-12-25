import { lazy, Suspense, useEffect, useState, type ComponentType } from "react";

/** Browser-only lazy component, like next/dynamic with ssr: false. */
export default function dynamic<P extends object>(load: () => Promise<{ default: ComponentType<P> }>, _options?: { ssr?: boolean }) {
  const Lazy = lazy(load) as unknown as ComponentType<P>;
  return function Dynamic(props: P) {
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    return ready ? <Suspense fallback={null}><Lazy {...props} /></Suspense> : null;
  };
}
