import CheckoutClient from "@/components/modules/checkout/CheckoutClient";
import React from "react";

// Nextjs ISR caching strategy
export const revalidate = false;

export default function page() {
  return <CheckoutClient />;
}

// Nextjs dynamic metadata
export function generateMetadata() {
  return {
    title: "Thanh toán | STOREFRONT",
    description: "Xác nhận đơn hàng và thanh toán tại STOREFRONT.",
  };
}
