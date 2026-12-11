const vnd = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatMoney(amount: number | string, currency = "vnd"): string {
  return (currency === "usd" ? usd : vnd).format(Number(amount));
}
