export default function MovedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-amber-400">Deployment Notice</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">We’ve moved this project to GitHub Pages</h1>
        <p className="mt-4 text-base leading-7 text-slate-300">
          While deploying on Vercel, we hit the <span className="font-medium text-white">Hobby plan limit of 12 Serverless Functions per deployment</span>.
          To keep the project available without deployment blockers, we moved the live site to GitHub Pages.
        </p>
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
          <p><span className="font-medium text-slate-100">Vercel issue:</span> <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">exceeded_serverless_functions_per_deployment</code></p>
          <p className="mt-2"><span className="font-medium text-slate-100">Current live site:</span> GitHub Pages</p>
        </div>
        <a
          href="https://scientistPargain.github.io/asset_inventory_planner/"
          className="mt-8 inline-flex items-center justify-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
        >
          Open GitHub Pages Site
        </a>
      </div>
    </main>
  );
}
