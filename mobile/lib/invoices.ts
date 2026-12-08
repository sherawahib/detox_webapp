export type InvoiceStatus = "pending" | "payment_submitted" | "paid";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function getInvoiceStatusLabel(status: string): string {
  switch (status) {
    case "paid":
      return "Paid";
    case "payment_submitted":
      return "Payment submitted";
    case "pending":
      return "Awaiting payment";
    default:
      return status.replace(/_/g, " ");
  }
}

export function getInvoiceStatusColor(status: string): string {
  switch (status) {
    case "paid":
      return "#059669";
    case "payment_submitted":
      return "#d97706";
    default:
      return "#0284c7";
  }
}
