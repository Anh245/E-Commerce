"use client";
import { statusLabel } from "@/utils/ui-labels";
import { formatMoney } from "@/utils/money";
import React, { useEffect, useState } from "react";
import AdminHeader from "@/components/modules/admin/AdminHeader";
import { ArrowLeft, CheckCircle2, Circle, Truck, Package } from "lucide-react";
import { OrderService } from "@/services/api/order.service";
import Link from "next/link";

const STATUS_CLASS: Record<string, string> = {
  PENDING: "badge-pending", SHIPPED: "badge-shipped",
  DELIVERED: "badge-delivered", CANCELLED: "badge-cancelled",
};

const TIMELINE = [
  { key: "PENDING",   label: "Đã đặt hàng", icon: Package },
  { key: "SHIPPED",   label: "Đã gửi hàng",      icon: Truck },
  { key: "DELIVERED", label: "Đã giao hàng",    icon: CheckCircle2 },
];

export default function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    OrderService.getOrderByIdAdmin(params.id)
      .then((res: any) => setOrder(res?.data ?? res))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [params.id]);

  if (isLoading) return (
    <>
      <AdminHeader title="Chi tiết đơn hàng" />
      <div className="admin-content" style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
        <span style={{ color: "var(--admin-text-muted)" }}>Đang tải...</span>
      </div>
    </>
  );

  if (!order) return (
    <>
      <AdminHeader title="Chi tiết đơn hàng" />
      <div className="admin-content"><div style={{ color: "var(--admin-text-muted)", padding: "2rem" }}>Không tìm thấy đơn hàng.</div></div>
    </>
  );

  const statusIdx = TIMELINE.findIndex(s => s.key === order.status);

  return (
    <>
      <AdminHeader title={`Đơn hàng #${order.id?.slice(0, 8)}`} subtitle={`Trạng thái: ${statusLabel(order.status)}`} />
      <div className="admin-content">
        <Link href="/admin/orders" className="admin-btn-ghost" style={{ marginBottom: "1.25rem", display: "inline-flex" }}>
          <ArrowLeft size={15} /> Về danh sách đơn hàng
        </Link>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "1.25rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="admin-card">
              <h3 style={{ fontWeight: 600, marginBottom: "1rem", fontSize: "0.95rem" }}>Thông tin khách hàng</h3>
              <p style={{ fontSize: "0.875rem" }}>Mã người dùng: <code>{order.userId}</code></p>
              <p style={{ fontSize: "0.875rem", color: "var(--admin-text-muted)", marginTop: "0.5rem" }}>
                Ngày tạo: {new Date(order.createdAt).toLocaleString("vi-VN")}
              </p>
              <div style={{ marginTop: "1rem", padding: "0.75rem", background: "var(--admin-bg)", borderRadius: "var(--admin-radius-md)", fontSize: "0.875rem" }}>
                <strong>Giao hàng:</strong> {order.shippingAddress || "N/A"}
              </div>
            </div>

            <div className="admin-card" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid var(--admin-border)" }}>
                <h3 style={{ fontWeight: 600, fontSize: "0.95rem" }}>Sản phẩm trong đơn</h3>
              </div>
              <table className="admin-table">
                <thead><tr><th>Mã sản phẩm</th><th>Số lượng</th></tr></thead>
                <tbody>
                  {(order.items ?? order.cartItems ?? []).map((item: any, i: number) => (
                    <tr key={i}>
                      <td style={{ fontSize: "0.82rem" }}>{item.productId}</td>
                      <td>{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="admin-card">
              <h3 style={{ fontWeight: 600, marginBottom: "1rem", fontSize: "0.95rem" }}>Tóm tắt</h3>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                <span style={{ color: "var(--admin-text-muted)", fontSize: "0.875rem" }}>Tổng cộng</span>
                <span style={{ fontWeight: 700 }}>{formatMoney(order.total ?? order.totalAmount ?? 0, order.currency ?? "usd")}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.25rem" }}>
                <span style={{ color: "var(--admin-text-muted)", fontSize: "0.875rem" }}>Trạng thái</span>
                <span className={`admin-badge ${STATUS_CLASS[order.status] ?? ""}`}>{statusLabel(order.status)}</span>
              </div>
              <button className="admin-btn-primary" style={{ width: "100%" }}>Cập nhật trạng thái</button>
            </div>

            <div className="admin-card">
              <h3 style={{ fontWeight: 600, marginBottom: "1rem", fontSize: "0.95rem" }}>Tiến trình</h3>
              {TIMELINE.map((step, idx) => {
                const done = idx <= statusIdx;
                const Icon = done ? step.icon : Circle;
                return (
                  <div key={step.key} style={{ display: "flex", gap: "0.75rem", paddingBottom: idx < TIMELINE.length - 1 ? "1rem" : 0 }}>
                    <div style={{ width: 22, height: 22, borderRadius: "50%", background: done ? "var(--admin-primary)" : "var(--admin-border)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={12} color={done ? "#fff" : "var(--admin-text-muted)"} />
                    </div>
                    <span style={{ fontSize: "0.85rem", fontWeight: done ? 600 : 400, color: done ? "var(--admin-text)" : "var(--admin-text-muted)" }}>{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}