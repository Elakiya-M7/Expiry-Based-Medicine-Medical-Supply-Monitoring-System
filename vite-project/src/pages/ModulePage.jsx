import { Link } from "react-router-dom";
import ModuleMenu from "../Components/ModuleMenu";

function ModulePage({ title, description }) {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row">
        <aside className="lg:w-60 lg:shrink-0">
          <nav
            aria-label="Main menu"
            className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 lg:sticky lg:top-6 lg:flex-col"
          >
            <ModuleMenu />
          </nav>
        </aside>
        <section className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <Link to="/dashboard" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            Back to dashboard
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-wider text-emerald-700">ExpiryMed module</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-3 text-slate-600">{description}</p>
          <div className="mt-7 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            This module is not built yet. Its features will be added in the next project steps.
          </div>
        </section>
      </div>
    </main>
  );
}

export default ModulePage;
