"use client";
import { statusLabel } from "@/utils/ui-labels";
import { formatMoney } from "@/utils/money";
import React, { useEffect, useState } from "react";
import AdminHeader from "@/components/modules/admin/AdminHeader";
import { TrendingUp, ShoppingBag, Users, Package, ArrowUpRight, ArrowDownRight, Eye } from "lucide-react";
import { OrderService } from "@/services/api/order.service";
import { UserService } from "@/services/api/user.service";
import { ProductService } from "@/services/api/product.Service";
import styles from "./page.module.scss";

const STATUS_CLASS: Record<string, string> = {
  PENDING: "badge-pending", SHIPPED: "badge-shipped",
  DELIVERED: "badge-delivered", CANCELLED: "badge-cancelled",
};

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ orderTotals: {} as Record<string, number>, totalOrders: 0, totalUsers: 0, totalProducts: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, usersRes, productsRes] = await Promise.allSettled([
          OrderService.getAllOrdersAdmin({ limit: 8 }),
          UserService.getAllUsers(),
          ProductService.getProducts({ limit: 1 }),
        ]);
        if (ordersRes.status === "fulfilled") {
          const data = ordersRes.value;
          const list: any[] = data.data ?? [];
          setOrders(list.slice(0, 8));
          const orderTotals: Record<string, number> = {};
          for (const order of data.data ?? []) {
            const currency = order.currency ?? "usd";
            orderTotals[currency] = (orderTotals[currency] ?? 0) + Number(order.total ?? order.totalAmount ?? 0);
          }
          setStats((p) => ({ ...p, totalOrders: data.total ?? list.length, orderTotals }));
        }
        if (usersRes.status === "fulfilled") {
          const users = usersRes.value;
          setStats((p) => ({ ...p, totalUsers: Array.isArray(users) ? users.length : 0 }));
        }
        if (productsRes.status === "fulfilled") {
          const meta = productsRes.value?.meta;
          setStats((p) => ({ ...p, totalProducts: meta?.total ?? 0 }));
        }
      } catch (err) { console.error(err); }
      finally { setIsLoading(false); }
    };
    fetchData();
  }, []);

  const STAT_CARDS = [
    { label: "Giá trị đơn hàng gần đây", value: Object.entries(stats.orderTotals).map(([currency, amount]) => formatMoney(amount, currency)).join(" / ") || formatMoney(0), change: "8 đơn hàng gần nhất", up: true,  icon: TrendingUp,  iconColor: "#059669", iconBg: "#dcfce7" },
    { label: "Tổng số đơn hàng",  value: String(stats.totalOrders),               change: "+8,3% tháng này",  up: true,  icon: ShoppingBag, iconColor: "#2563eb", iconBg: "#dbeafe" },
    { label: "Tổng số người dùng",   value: String(stats.totalUsers),                change: "+15,2% tháng này", up: true,  icon: Users,       iconColor: "#7c3aed", iconBg: "#ede9fe" },
    { label: "Sản phẩm",      value: String(stats.totalProducts),             change: "Quản lý tồn kho",      up: false, icon: Package,     iconColor: "#d97706", iconBg: "#fef3c7" },
  ];

  const fmt = (d: string) => new Date(d).toLocaleDateString("vi-VN", { month: "short", day: "numeric", year: "numeric" });

  return (
    <>
      <AdminHeader
        title="Tổng quan quản trị"
        subtitle={new Date().toLocaleDateString("vi-VN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      />
      <div className="admin-content">
        <div className={styles.statsGrid}>
          {STAT_CARDS.map((card) => (
            <div key={card.label} className="stat-card">
              <div className={styles.statTop}>
                <span className="stat-label">{card.label}</span>
                <div className={styles.statIconWrap} style={{ background: card.iconBg }}>
                  <card.icon size={18} color={card.iconColor} />
                </div>
              </div>
              <span className="stat-value">
                {isLoading ? <span className={styles.skeleton} style={{ display: "inline-block", width: 80, height: 28, borderRadius: 4 }} /> : card.value}
              </span>
              <span className={"stat-change " + (card.up ? "up" : "warn")}>
                {card.up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                {card.change}
              </span>
            </div>
          ))}
        </div>

        <div className={"admin-card " + styles.tableCard}>
          <div className={styles.tableHeader}>
            <h2 className={styles.sectionTitle}>Đơn hàng gần đây</h2>
            <a href="/admin/orders" className="admin-btn-ghost">Xem tất cả</a>
          </div>
          {isLoading ? (
            <div className={styles.loadingRows}>
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className={styles.skeletonRow} />)}
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Mã đơn hàng</th><th>Mã người dùng</th><th>Số tiền</th><th>Trạng thái</th><th>Ngày</th><th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "var(--admin-text-muted)", padding: "2rem" }}>Chưa có đơn hàng</td>
                    </tr>
                  ) : orders.map((order) => (
                    <tr key={order.id}>
                      <td><span style={{ fontFamily: "monospace", fontSize: "0.8rem", color: "var(--admin-text-muted)" }}>{"#" + order.id.slice(0, 8)}</span></td>
                      <td style={{ fontSize: "0.85rem" }}>{(order.userId ?? "").slice(0, 12) + "…"}</td>
                      <td style={{ fontWeight: 600 }}>{formatMoney(order.total ?? order.totalAmount ?? 0, order.currency ?? "usd")}</td>
                      <td><span className={"admin-badge " + (STATUS_CLASS[order.status] ?? "")}>{statusLabel(order.status)}</span></td>
                      <td style={{ color: "var(--admin-text-muted)", fontSize: "0.82rem" }}>{fmt(order.createdAt)}</td>
                      <td>
                        <a href={"/admin/orders/" + order.id} className="admin-btn-edit"><Eye size={13} /> Xem</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
