import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ModuleMenu from "../Components/ModuleMenu";
import { getMedicines } from "../services/medicines";

const summaryCards = [
  { key: "total", label: "Total medicines", color: "border-emerald-500", note: "In your inventory" },
  { key: "expired", label: "Expired", color: "border-red-500", note: "Needs attention" },
  { key: "expiringSoon", label: "Expiring soon", color: "border-amber-500", note: "Within 30 days" },
  { key: "lowStock", label: "Low stock", color: "border-orange-500", note: "At minimum level" },
];

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getSummary(medicines) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = dateKey(today);
  const expiringLimit = new Date(today);
  expiringLimit.setDate(expiringLimit.getDate() + 30);
  const expiringLimitKey = dateKey(expiringLimit);

  return medicines.reduce(
    (counts, medicine) => {
      const expiry = medicine.expiryDate.slice(0, 10);
      if (expiry < todayKey) {
        counts.expired += 1;
      } else if (expiry <= expiringLimitKey) {
        counts.expiringSoon += 1;
      }

      if (medicine.quantity <= medicine.minimumLevel) {
        counts.lowStock += 1;
      }

      return counts;
    },
    { total: medicines.length, expired: 0, expiringSoon: 0, lowStock: 0 },
  );
}

function DashboardPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("medicine_token");
  const userName = localStorage.getItem("medicine_user_name");
  const [summary, setSummary] = useState({ total: 0, expired: 0, expiringSoon: 0, lowStock: 0 });
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    getMedicines("", token)
      .then(({ medicines }) => {
        if (isCurrent) {
          setSummary(getSummary(medicines));
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setSummaryError(error.message);
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsSummaryLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [token]);

  function handleLogout() {
    localStorage.removeItem("medicine_token");
    localStorage.removeItem("medicine_user_name");
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-sm font-bold text-white">
              EM
            </div>
            <div>
              <p className="font-bold leading-tight text-slate-900">ExpiryMed</p>
              <p className="text-xs text-slate-500">Medicine stock monitor</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-600 sm:inline">
              {userName ? `Hello, ${userName}` : "Welcome"}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-6 sm:px-8 lg:flex-row lg:py-8">
        <aside className="lg:w-60 lg:shrink-0">
          <nav
            aria-label="Main menu"
            className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 lg:sticky lg:top-6 lg:flex-col"
          >
            <ModuleMenu />
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <section>
            <p className="text-sm font-semibold text-emerald-700">Dashboard</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {userName ? `Welcome, ${userName}` : "Welcome"}
            </h1>
            <p className="mt-2 text-slate-600">Here’s a quick look at your medicine inventory.</p>
          </section>

          <section aria-label="Inventory summary" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <article
                key={card.label}
                className={`rounded-xl border border-slate-200 border-l-4 ${card.color} bg-white p-5 shadow-sm`}
              >
                <p className="text-sm font-medium text-slate-600">{card.label}</p>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {isSummaryLoading ? "..." : summary[card.key]}
                </p>
                <p className="mt-1 text-sm text-slate-500">{card.note}</p>
              </article>
            ))}
          </section>

          <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-lg font-semibold text-emerald-700">
              i
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Inventory overview</h2>
            {summaryError ? (
              <p role="alert" className="mt-2 max-w-2xl text-sm leading-6 text-red-700">
                Could not load the inventory summary: {summaryError}
              </p>
            ) : (
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                {isSummaryLoading
                  ? "Loading your inventory summary..."
                  : summary.total === 0
                    ? "No medicine records yet. Use Medicine Registration in the menu to add your first batch."
                    : `Showing expiry and stock alerts for your ${summary.total} registered medicine batches.`}
              </p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default DashboardPage;
