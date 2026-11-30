"use client";

import { useEffect, useState } from "react";

const GITHUB_PAGES_URL = "https://scientistPargain.github.io/asset_inventory_planner/";

export default function MovedPage() {
  const [seconds, setSeconds] = useState(10);

  useEffect(() => {
    if (seconds <= 0) {
      window.location.href = GITHUB_PAGES_URL;
      return;
    }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
        </div>
        <p className="text-center text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Deployment Notice</p>
        <h1 className="mt-2 text-center text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Project moved to GitHub Pages</h1>
        <p className="mt-4 text-center text-sm leading-6 text-slate-600">
          We hit Vercel’s Hobby plan limit of <span className="font-medium text-slate-900">12 Serverless Functions per deployment</span>, so this project is now hosted on GitHub Pages.
        </p>

        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <div className="flex items-center justify-between gap-3">
            <span>Redirecting to GitHub Pages in</span>
            <span className="font-mono text-base font-semibold tabular-nums text-slate-900">{seconds}s</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-primary transition-all duration-1000 ease-linear" style={{ width: `${((10 - seconds) / 10) * 100}%` }} />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a href={GITHUB_PAGES_URL} className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-[#1E40AF]">
            Open GitHub Pages now
          </a>
        </div>
      </div>
    </main>
  );
}
