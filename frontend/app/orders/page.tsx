"use client";
import { orderFilterLabel, statusLabel } from "@/utils/ui-labels";
import { formatMoney } from "@/utils/money";
import React, { useEffect, useState } from "react";
import Header from "@/components/modules/landing/Header";
import Footer from "@/components/modules/landing/Footer";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { OrderService } from "@/services/api/order.service";
import { ShoppingBag, Eye } from "lucide-react";
import Link from "next/link";
import styles from "./page.module.scss";

const STATUS_CLASS: Record<string, string> = {
  PENDING: "badge-pending",
  SHIPPED: "badge-shipped",
  DELIVERED: "badge-delivered",
  CANCELLED: "badge-cancelled",
};

const TABS = [
  "All",
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function OrdersPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/auth/login");
      return;
    }
    const fetch = async () => {
      setIsLoading(true);
      try {
        const params: any = { page, limit };
        if (activeTab !== "All") params.status = activeTab;
        const res = await OrderService.getMyOrders(params);
        setOrders(res?.data ?? []);
        setTotal(res?.total ?? 0);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetch();
  }, [isAuthenticated, activeTab, page, router]);

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.pageHeader}>
            <div className={styles.iconWrap}>
              <ShoppingBag size={24} />
            </div>
            <div>
              <h1 className={styles.title}>Đơn hàng của tôi</h1>
              <p className={styles.subtitle}>{total} đơn hàng</p>
            </div>
          </div>

          {/* Tabs */}
          <div className={styles.tabs}>
            {TABS.map((tab) => (
              <button
                key={tab}
                className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ""}`}
                onClick={() => {
                  setActiveTab(tab);
                  setPage(1);
                }}
              >
                {orderFilterLabel(tab)}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className={styles.loadingList}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={styles.skItem} />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className={styles.empty}>
              <ShoppingBag size={40} strokeWidth={1} />
              <p>Không tìm thấy đơn hàng.</p>
              <Link href="/products" className={styles.shopBtn}>
                Xem sản phẩm
              </Link>
            </div>
          ) : (
            <div className={styles.orderList}>
              {orders.map((o) => (
                <div key={o.id} className={styles.orderCard}>
                  <div className={styles.orderTop}>
                    <div>
                      <p className={styles.orderId}>
                        Đơn hàng #{o.id?.slice(0, 8)}
                      </p>
                      {o.paymentMethod === "COD" && (
                        <p className={styles.orderDate}>
                          Thanh toán khi nhận hàng
                          {o.paymentStatus === "PENDING"
                            ? " · Chờ thu tiền"
                            : ""}
                        </p>
                      )}
                      <p className={styles.orderDate}>
                        {new Date(o.createdAt).toLocaleDateString("vi-VN", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div className={styles.orderRight}>
                      <span
                        className={`admin-badge ${STATUS_CLASS[o.status] ?? ""}`}
                      >
                        {statusLabel(o.status)}
                      </span>
                      <span className={styles.amount}>
                        {formatMoney(
                          o.total ?? o.totalAmount ?? 0,
                          o.currency ?? "usd",
                        )}
                      </span>
                    </div>
                  </div>
                  <div className={styles.orderBottom}>
                    <p className={styles.address}>
                      {o.shippingAddress || "Chưa có địa chỉ"}
                    </p>
                    <Link href={`/orders/${o.id}`} className={styles.viewBtn}>
                      <Eye size={14} /> Xem chi tiết
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {Math.ceil(total / limit) > 1 && (
            <div className={styles.pagination}>
              <button
                className={styles.pgBtn}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                ← Trước
              </button>
              <span>
                Trang {page} / {Math.ceil(total / limit)}
              </span>
              <button
                className={styles.pgBtn}
                onClick={() =>
                  setPage((p) => Math.min(Math.ceil(total / limit), p + 1))
                }
                disabled={page >= Math.ceil(total / limit)}
              >
                Tiếp →
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
