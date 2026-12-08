"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { formatCurrency } from "@/lib/portal-format";

export type PortalProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  benefit: string;
  price: number;
  imageUrl: string;
  categoryId: string | null;
  categoryName: string | null;
  active: boolean;
  sortOrder: number;
};

type CategoryOption = { id: string; name: string };

type FormState = {
  name: string;
  description: string;
  benefit: string;
  price: string;
  imageUrl: string;
  categoryId: string;
  active: boolean;
  sortOrder: string;
};

const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  benefit: "",
  price: "",
  imageUrl: "",
  categoryId: "",
  active: true,
  sortOrder: "0",
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 700_000) {
      reject(new Error("Image must be under 700KB. Use a smaller image or paste an image URL."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.readAsDataURL(file);
  });
}

interface ProductsAdminClientProps {
  initialProducts: PortalProduct[];
  categories: CategoryOption[];
}

export function ProductsAdminClient({
  initialProducts,
  categories,
}: ProductsAdminClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const usedCategoryIds = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      if (p.categoryId && p.id !== editingId) set.add(p.categoryId);
    }
    return set;
  }, [products, editingId]);

  function startCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  }

  function startEdit(product: PortalProduct) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      benefit: product.benefit,
      price: String(product.price),
      imageUrl: product.imageUrl,
      categoryId: product.categoryId ?? "",
      active: product.active,
      sortOrder: String(product.sortOrder),
    });
    setError(null);
    setShowForm(true);
  }

  async function onImageFile(file: File | null) {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      setForm((f) => ({ ...f, imageUrl: dataUrl }));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    }
  }

  async function saveProduct() {
    setSaving(true);
    setError(null);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      benefit: form.benefit.trim(),
      price: Number(form.price),
      imageUrl: form.imageUrl.trim(),
      categoryId: form.categoryId || null,
      active: form.active,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const res = await fetch(
        editingId ? `/api/portal/products/${editingId}` : "/api/portal/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not save product");
        return;
      }

      const saved = data.product as PortalProduct;
      setProducts((list) => {
        if (editingId) {
          return list.map((p) => (p.id === editingId ? saved : p));
        }
        return [...list, saved].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
        );
      });
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      router.refresh();
    } catch {
      setError("Could not save product");
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct(id: string) {
    if (!confirm("Delete this product? Referrals for its mapped result will stop.")) {
      return;
    }
    const res = await fetch(`/api/portal/products/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Delete failed");
      return;
    }
    setProducts((list) => list.filter((p) => p.id !== id));
    if (editingId === id) {
      setShowForm(false);
      setEditingId(null);
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-sky-700">
          Upload products and map each to an assessment result category. Top-scoring
          categories on a customer&apos;s test refer the mapped product.
        </p>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          Add product
        </button>
      </div>

      {showForm ? (
        <div className="rounded-2xl border border-sky-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[#1e3a5f]">
            {editingId ? "Edit product" : "New product"}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-sky-800">Name</span>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-sky-200 px-3 py-2 text-[#1e3a5f]"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-sky-800">Description</span>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                rows={3}
                className="mt-1 w-full rounded-xl border border-sky-200 px-3 py-2 text-[#1e3a5f]"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-sky-800">Benefit line</span>
              <input
                value={form.benefit}
                onChange={(e) => setForm((f) => ({ ...f, benefit: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-sky-200 px-3 py-2 text-[#1e3a5f]"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-sky-800">Price (USD)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-sky-200 px-3 py-2 text-[#1e3a5f]"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-sky-800">
                Refer on result category
              </span>
              <select
                value={form.categoryId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, categoryId: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-sky-200 px-3 py-2 text-[#1e3a5f]"
              >
                <option value="">— No referral mapping —</option>
                {categories.map((c) => (
                  <option
                    key={c.id}
                    value={c.id}
                    disabled={usedCategoryIds.has(c.id)}
                  >
                    {c.name}
                    {usedCategoryIds.has(c.id) ? " (already mapped)" : ""}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs text-sky-600">
                When this category scores in a customer&apos;s top results, this product
                is referred.
              </span>
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="font-medium text-sky-800">Image URL</span>
              <input
                value={form.imageUrl.startsWith("data:") ? "" : form.imageUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, imageUrl: e.target.value }))
                }
                placeholder="https://… or upload a file below"
                className="mt-1 w-full rounded-xl border border-sky-200 px-3 py-2 text-[#1e3a5f]"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="inline-flex items-center gap-2 font-medium text-sky-800">
                <Upload className="h-4 w-4" />
                Upload image file
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void onImageFile(e.target.files?.[0] ?? null)}
                className="mt-1 block w-full text-sm text-sky-700"
              />
            </label>
            {form.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.imageUrl}
                alt="Preview"
                className="h-28 w-28 rounded-xl border border-sky-100 object-cover sm:col-span-2"
              />
            ) : null}
            <label className="flex items-center gap-2 text-sm text-sky-800">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, active: e.target.checked }))
                }
              />
              Active (shown to customers)
            </label>
            <label className="block text-sm">
              <span className="font-medium text-sky-800">Sort order</span>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sortOrder: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-sky-200 px-3 py-2 text-[#1e3a5f]"
              />
            </label>
          </div>

          {error ? (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void saveProduct()}
              className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
            >
              {saving ? "Saving…" : editingId ? "Save changes" : "Create product"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setError(null);
              }}
              className="rounded-xl border border-sky-200 px-4 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sky-200 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-sky-400" />
          <p className="mt-3 text-sky-700">No products yet.</p>
          <p className="mt-1 text-sm text-sky-600">
            Add your first product and map it to a result category.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-sky-200/60 bg-white shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-40 w-full object-cover bg-sky-50"
              />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-[#1e3a5f]">{product.name}</h3>
                  <span className="shrink-0 text-sm font-medium text-teal-700">
                    {formatCurrency(product.price)}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm text-sky-700">
                  {product.description || product.benefit}
                </p>
                <p className="text-xs font-medium text-sky-600">
                  {product.categoryName
                    ? `Refers on: ${product.categoryName}`
                    : "No result mapping"}
                  {!product.active ? " · Inactive" : ""}
                </p>
                <div className="mt-auto flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => startEdit(product)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-sky-200 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeProduct(product.id)}
                    className="inline-flex items-center justify-center rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    aria-label={`Delete ${product.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
