import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import ModuleMenu from "../Components/ModuleMenu";
import { createMedicine, deleteMedicine, getMedicines, updateMedicine } from "../services/medicines";
import { z } from "zod";

const medicineSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(100),
  category: z.string().trim().min(1, "Enter a category").max(60),
  batchNumber: z.string().trim().min(1, "Enter a batch number").max(60),
  quantity: z.preprocess(
    (value) => (value === "" || value === undefined ? undefined : Number(value)),
    z.number({ error: "Enter a quantity" }).int("Use a whole number").min(0, "Quantity cannot be negative"),
  ),
  minimumLevel: z.preprocess(
    (value) => (value === "" || value === undefined ? undefined : Number(value)),
    z.number({ error: "Enter a minimum level" }).int("Use a whole number").min(0, "Minimum level cannot be negative"),
  ),
  expiryDate: z
    .string()
    .refine((value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, {
      message: "Choose a valid expiry date",
    }),
});

const emptyMedicine = {
  name: "",
  category: "",
  batchNumber: "",
  quantity: "",
  minimumLevel: "",
  expiryDate: "",
};

function MedicinePage() {
  const token = localStorage.getItem("medicine_token");
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(medicineSchema), defaultValues: emptyMedicine });

  useEffect(() => {
    let isCurrent = true;

    getMedicines(search, token)
      .then((result) => {
        if (isCurrent) {
          setMedicines(result.medicines);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setPageError(error.message);
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [search, token, refreshKey]);

  async function onSubmit(values) {
    setIsSaving(true);
    setFormError("");
    setPageError("");
    setNotice("");

    try {
      if (editingId) {
        await updateMedicine(editingId, values, token);
        setNotice("Medicine updated.");
      } else {
        await createMedicine(values, token);
        setNotice("Medicine saved to the database.");
      }

      setEditingId(null);
      reset(emptyMedicine);
      setIsLoading(true);
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  function startEditing(medicine) {
    setEditingId(medicine._id);
    setFormError("");
    setNotice("");
    reset({
      name: medicine.name,
      category: medicine.category,
      batchNumber: medicine.batchNumber,
      quantity: medicine.quantity,
      minimumLevel: medicine.minimumLevel,
      expiryDate: new Date(medicine.expiryDate).toISOString().slice(0, 10),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditing() {
    setEditingId(null);
    setFormError("");
    reset(emptyMedicine);
  }

  async function handleDelete(medicine) {
    if (!window.confirm(`Delete ${medicine.name} (batch ${medicine.batchNumber})?`)) {
      return;
    }

    setPageError("");
    setNotice("");

    try {
      await deleteMedicine(medicine._id, token);
      if (editingId === medicine._id) {
        cancelEditing();
      }
      setNotice("Medicine deleted.");
      setIsLoading(true);
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setPageError(error.message);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
          <p className="font-bold text-slate-900">ExpiryMed</p>
          <p className="text-xs text-slate-500">Medicine stock monitor</p>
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
          <section className="mb-6">
            <p className="text-sm font-semibold text-emerald-700">Medicine Registration</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Medicine inventory</h1>
            <p className="mt-2 text-slate-600">Add a medicine batch and keep its quantity and expiry date recorded.</p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingId ? "Edit medicine" : "Register a medicine"}
            </h2>
            {formError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </p>
            )}
            {notice && (
              <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                {notice}
              </p>
            )}

            <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
              <label className="text-sm font-medium text-slate-700">
                Medicine name
                <input
                  {...register("name")}
                  type="text"
                  maxLength={100}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="mt-1 block text-sm text-red-600">{errors.name.message}</span>}
              </label>

              <label className="text-sm font-medium text-slate-700">
                Category
                <input
                  {...register("category")}
                  type="text"
                  maxLength={60}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  aria-invalid={Boolean(errors.category)}
                />
                {errors.category && (
                  <span className="mt-1 block text-sm text-red-600">{errors.category.message}</span>
                )}
              </label>

              <label className="text-sm font-medium text-slate-700">
                Batch number
                <input
                  {...register("batchNumber")}
                  type="text"
                  maxLength={60}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  aria-invalid={Boolean(errors.batchNumber)}
                />
                {errors.batchNumber && (
                  <span className="mt-1 block text-sm text-red-600">{errors.batchNumber.message}</span>
                )}
              </label>

              <label className="text-sm font-medium text-slate-700">
                Quantity
                <input
                  {...register("quantity")}
                  type="number"
                  min="0"
                  step="1"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  aria-invalid={Boolean(errors.quantity)}
                />
                {errors.quantity && (
                  <span className="mt-1 block text-sm text-red-600">{errors.quantity.message}</span>
                )}
              </label>

              <label className="text-sm font-medium text-slate-700">
                Minimum stock level
                <input
                  {...register("minimumLevel")}
                  type="number"
                  min="0"
                  step="1"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  aria-invalid={Boolean(errors.minimumLevel)}
                />
                {errors.minimumLevel && (
                  <span className="mt-1 block text-sm text-red-600">{errors.minimumLevel.message}</span>
                )}
              </label>

              <label className="text-sm font-medium text-slate-700">
                Expiry date
                <input
                  {...register("expiryDate")}
                  type="date"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  aria-invalid={Boolean(errors.expiryDate)}
                />
                {errors.expiryDate && (
                  <span className="mt-1 block text-sm text-red-600">{errors.expiryDate.message}</span>
                )}
              </label>

              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? "Saving..." : editingId ? "Save changes" : "Save medicine"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="mt-8">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Registered medicines</h2>
                <p className="mt-1 text-sm text-slate-600">Search by name, category or batch number.</p>
              </div>
              <label className="text-sm font-medium text-slate-700 sm:w-72">
                Search
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setIsLoading(true);
                    setPageError("");
                    setSearch(event.target.value);
                  }}
                  placeholder="Search medicines"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
            </div>

            {pageError && (
              <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {pageError}
              </p>
            )}

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Medicine</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Batch</th>
                    <th className="px-4 py-3 font-semibold">Quantity</th>
                    <th className="px-4 py-3 font-semibold">Minimum</th>
                    <th className="px-4 py-3 font-semibold">Expiry</th>
                    <th className="px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                        Loading medicines...
                      </td>
                    </tr>
                  ) : medicines.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                        {search ? "No medicines match your search." : "No medicines registered yet."}
                      </td>
                    </tr>
                  ) : (
                    medicines.map((medicine) => (
                      <tr key={medicine._id} className="text-slate-700">
                        <td className="px-4 py-3 font-medium text-slate-900">{medicine.name}</td>
                        <td className="px-4 py-3">{medicine.category}</td>
                        <td className="px-4 py-3">{medicine.batchNumber}</td>
                        <td className="px-4 py-3">{medicine.quantity}</td>
                        <td className="px-4 py-3">{medicine.minimumLevel}</td>
                        <td className="px-4 py-3">{medicine.expiryDate.slice(0, 10)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-3">
                            <button
                              type="button"
                              onClick={() => startEditing(medicine)}
                              className="font-semibold text-emerald-700 hover:text-emerald-900"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(medicine)}
                              className="font-semibold text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default MedicinePage;
