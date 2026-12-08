"use client";

import Link from "next/link";
import { formatCurrency, formatDateTime } from "@/lib/portal-format";
import type { OrderItemPayload, RankedRecommendation } from "@/lib/wellness-products";

type AssessmentSummary = {
  id: string;
  toxicLevelPercent: number;
  toxicLevelLabel: string;
  packageNumber: number;
  completedAt: string | Date;
  categories: Array<{ categoryId: string; name: string; percent: number }>;
  recommendations: RankedRecommendation[];
};

type OrderSummary = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  createdAt: string | Date;
  items: OrderItemPayload[];
};

interface CustomerProductsPanelProps {
  patientId: string;
  assessments: AssessmentSummary[];
  orders: OrderSummary[];
}

export function CustomerProductsPanel({
  patientId,
  assessments,
  orders,
}: CustomerProductsPanelProps) {
  if (assessments.length === 0 && orders.length === 0) {
    return (
      <p className="text-sky-700">
        No assessment results yet — product referrals appear after a customer
        completes the detox challenge.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {assessments.map((assessment) => (
        <section
          key={assessment.id}
          className="rounded-2xl border border-sky-200/60 bg-white p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-[#1e3a5f]">
                Result · {assessment.toxicLevelLabel} (
                {assessment.toxicLevelPercent.toFixed(0)}%)
              </h3>
              <p className="text-sm text-sky-600">
                {formatDateTime(assessment.completedAt)} · Package{" "}
                {assessment.packageNumber}
              </p>
            </div>
            <Link
              href={`/portal/patients/${patientId}/results/${assessment.id}`}
              className="text-sm font-medium text-teal-700 hover:text-teal-900"
            >
              Full result details →
            </Link>
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-500">
              Category scores
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {[...assessment.categories]
                .sort((a, b) => b.percent - a.percent)
                .map((cat) => (
                  <div
                    key={cat.categoryId}
                    className="flex items-center justify-between rounded-lg bg-sky-50 px-3 py-2 text-sm"
                  >
                    <span className="text-[#1e3a5f]">{cat.name}</span>
                    <span className="font-semibold text-teal-700">
                      {cat.percent.toFixed(0)}%
                    </span>
                  </div>
                ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-500">
              Referred products (top result categories)
            </p>
            {assessment.recommendations.length === 0 ? (
              <p className="mt-2 text-sm text-sky-700">
                No products mapped to these result categories yet. Set mappings
                under Products.
              </p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {assessment.recommendations.map((rec) => (
                  <div
                    key={`${assessment.id}-${rec.product.id}`}
                    className="overflow-hidden rounded-xl border border-sky-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={rec.product.imageUrl}
                      alt={rec.product.name}
                      className="h-28 w-full bg-sky-50 object-cover"
                    />
                    <div className="p-3">
                      <p className="text-xs font-medium text-teal-700">
                        #{rec.rank} · {rec.categoryName} (
                        {rec.categoryPercent.toFixed(0)}%)
                      </p>
                      <p className="font-semibold text-[#1e3a5f]">
                        {rec.product.name}
                      </p>
                      <p className="mt-1 text-xs text-sky-600 line-clamp-2">
                        {rec.product.description}
                      </p>
                      <p className="mt-1 text-sm text-sky-700">
                        {formatCurrency(rec.product.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}

      <section>
        <h3 className="mb-3 text-lg font-semibold text-[#1e3a5f]">
          Product orders
        </h3>
        {orders.length === 0 ? (
          <p className="text-sm text-sky-700">No product purchases yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-sky-200/60 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#1e3a5f]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-sky-600">
                      {formatDateTime(order.createdAt)} · {order.status}
                    </p>
                  </div>
                  <p className="font-semibold text-teal-700">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-sky-800">
                  {order.items.map((item, idx) => (
                    <li key={`${order.id}-${idx}`}>
                      {item.quantity}× {item.name}
                      {item.categoryName
                        ? ` · referred from ${item.categoryName}`
                        : ""}{" "}
                      ({formatCurrency(item.price)})
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
