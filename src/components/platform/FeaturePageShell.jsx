// src/components/platform/FeaturePageShell.jsx
import { useEffect, useState } from "react";
import { AlertTriangle, DatabaseZap, RefreshCw } from "lucide-react";
import { BackendNotConfiguredError } from "@/services/platformGateway";

/**
 * @param {{
 *   title: string;
 *   description: string;
 *   repo?: Record<string, (...args: any[]) => Promise<any>> | null;
 *   loadMethod?: string;
 *   blockedItems?: string[];
 *   extra?: import("react").ReactNode;
 * }} props
 */
export default function FeaturePageShell({
  title,
  description,
  repo = null,
  loadMethod = "list",
  blockedItems = [],
  extra = null,
}) {
  const [state, setState] = useState({
    loading: true,
    error: null,
    backendPending: false,
  });

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setState({
        loading: true,
        error: null,
        backendPending: false,
      });

      try {
        if (repo && typeof repo[loadMethod] === "function") {
          await repo[loadMethod]();
        }

        if (!cancelled) {
          setState({
            loading: false,
            error: null,
            backendPending: false,
          });
        }
      } catch (error) {
        if (cancelled) return;

        setState({
          loading: false,
          error: error instanceof Error ? error : new Error("Unknown page load failure"),
          backendPending: error instanceof BackendNotConfiguredError,
        });
      }
    }

    run();

    return () => {
      cancelled = true;
    };
  }, [repo, loadMethod]);

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">{description}</p>
      </div>

      {extra}

      {state.loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-slate-600">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span className="text-sm font-medium">Checking backend integration status…</span>
          </div>
        </div>
      ) : state.backendPending ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <DatabaseZap className="mt-0.5 h-5 w-5 text-amber-700" />
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-amber-900">Backend integration pending</h2>
              <p className="mt-2 text-sm text-amber-800">
                This page is sanitized and routed into the canonical platform, but the Firebase repository for this feature has not been connected yet.
              </p>

              {blockedItems.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-white/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                    Blocked until repository wiring is complete
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-slate-700">
                    {blockedItems.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-900">Required next step</p>
                <p className="mt-2 text-sm text-slate-700">
                  Replace the placeholder repository contract with a Firebase-backed repository and then re-enable page-specific data flows.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : state.error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-red-700" />
            <div>
              <h2 className="text-base font-semibold text-red-900">Page load failed</h2>
              <p className="mt-2 text-sm text-red-800">{state.error?.message || "Unknown error"}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
          <p className="text-sm font-medium text-emerald-800">Repository connected successfully.</p>
        </div>
      )}
    </div>
  );
}