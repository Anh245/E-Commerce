"use client";
import { statusLabel } from "@/utils/ui-labels";
import { formatMoney } from "@/utils/money";
import React, { useEffect, useState } from "react";
import Header from "@/components/modules/landing/Header";
import Footer from "@/components/modules/landing/Footer";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { UserService } from "@/services/api/user.service";
import { OrderService } from "@/services/api/order.service";
import { PaymentService } from "@/services/api/payment.service";
import { User, Mail, Phone, MapPin, Lock, ShoppingBag, CreditCard, ArrowRight, Pencil } from "lucide-react";
import styles from "./page.module.scss";

const STATUS_CLASS: Record<string, string> = {
  PENDING: "badge-pending", SHIPPED: "badge-shipped",
  DELIVERED: "badge-delivered", CANCELLED: "badge-cancelled",
};

export default function ProfilePage() {
  const { user, isAuthenticated, updateCurrentUser } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState<"info" | "orders" | "payments" | "password">("info");
  const [profile, setProfile] = useState<any>(null);

  // Passwords
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwMsg, setPwMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { router.replace("/auth/login"); return; }
    UserService.getProfile().then((data) => {
      setProfile(data);
      if (data) updateCurrentUser(data);
    }).catch(console.error);
    OrderService.getMyOrders().then((res) => setOrders(res?.data ?? [])).catch(console.error).finally(() => setIsLoadingOrders(false));
    PaymentService.getMyPayments().then(setPayments).catch(console.error);
  }, [isAuthenticated, router, updateCurrentUser]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: "error", text: "Mật khẩu xác nhận không khớp" }); return;
    }
    setPwLoading(true);
    try {
      await UserService.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwMsg({ type: "success", text: "Đổi mật khẩu thành công!" });
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch {
      setPwMsg({ type: "error", text: "Không thể đổi mật khẩu. Vui lòng kiểm tra mật khẩu hiện tại rồi thử lại." });
    } finally { setPwLoading(false); }
  };

  const displayUser = profile ?? user;

  return (
    <>
      <Header />
      <main className={styles.main}>
        {/* Banner */}
        <div className={styles.banner}>
          <div className={styles.avatarWrap}>
            <div className={styles.avatar}>
              {displayUser?.firstName?.[0] ?? displayUser?.email?.[0]?.toUpperCase() ?? "U"}
            </div>
          </div>
          <h1 className={styles.name}>
            {displayUser?.firstName
              ? `${displayUser.firstName} ${displayUser.lastName ?? ""}`.trim()
              : displayUser?.email}
          </h1>
          <p className={styles.role}>Thành viên</p>
          <div className={styles.stats}>
            <div className={styles.stat}><span className={styles.statNum}>{orders.length}</span><span className={styles.statLabel}>Đơn hàng</span></div>
            <div className={styles.statDivider} />
            <div className={styles.stat}><span className={styles.statNum}>{payments.length}</span><span className={styles.statLabel}>Thanh toán</span></div>
          </div>
        </div>

        <div className={styles.body}>
          {/* Tabs */}
          <div className={styles.tabs}>
            {([
              { key: "info",     label: "Thông tin cá nhân", icon: User },
              { key: "orders",   label: "Đơn hàng",        icon: ShoppingBag },
              { key: "payments", label: "Thanh toán",      icon: CreditCard },
              { key: "password", label: "Mật khẩu",      icon: Lock },
            ] as const).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                className={`${styles.tab} ${activeTab === key ? styles.tabActive : ""}`}
                onClick={() => setActiveTab(key)}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "info" && (
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2>Thông tin cá nhân</h2>
                <button className={styles.editBtn}><Pencil size={14} /> Chỉnh sửa</button>
              </div>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.infoIcon}><User size={15} /></span>
                  <div>
                    <p className={styles.infoLabel}>Họ và tên</p>
                    <p className={styles.infoValue}>
                      {displayUser?.firstName
                        ? `${displayUser.firstName} ${displayUser.lastName ?? ""}`.trim()
                        : "—"}
                    </p>
                  </div>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoIcon}><Mail size={15} /></span>
                  <div>
                    <p className={styles.infoLabel}>Email</p>
                    <p className={styles.infoValue}>{displayUser?.email ?? "—"}</p>
                  </div>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoIcon}><Phone size={15} /></span>
                  <div>
                    <p className={styles.infoLabel}>Điện thoại</p>
                    <p className={styles.infoValue}>{(displayUser as any)?.phone ?? "—"}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2>Lịch sử đơn hàng</h2>
                <a href="/orders" className={styles.viewAll}>Xem tất cả <ArrowRight size={14} /></a>
              </div>
              {isLoadingOrders ? (
                <div className={styles.loadingList}>
                  {Array.from({ length: 3 }).map((_, i) => <div key={i} className={styles.skItem} />)}
                </div>
              ) : orders.length === 0 ? (
                <p className={styles.empty}>Chưa có đơn hàng. <a href="/products">Mua sắm ngay →</a></p>
              ) : (
                <div className={styles.orderList}>
                  {orders.slice(0, 5).map((o) => (
                    <div key={o.id} className={styles.orderRow}>
                      <div className={styles.orderIcon}><ShoppingBag size={16} /></div>
                      <div className={styles.orderInfo}>
                        <p className={styles.orderId}>#{o.id?.slice(0, 8)}</p>
                        <p className={styles.orderDate}>{new Date(o.createdAt).toLocaleDateString("vi-VN")}</p>
                      </div>
                      <span className={`admin-badge ${STATUS_CLASS[o.status] ?? ""}`}>{statusLabel(o.status)}</span>
                      <span className={styles.orderAmount}>{formatMoney(o.total ?? o.totalAmount ?? 0, o.currency ?? "usd")}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "payments" && (
            <div className={styles.card}>
              <div className={styles.cardHeader}><h2>Lịch sử thanh toán</h2></div>
              {payments.length === 0 ? (
                <p className={styles.empty}>Chưa có giao dịch thanh toán.</p>
              ) : (
                <div className={styles.orderList}>
                  {payments.map((p) => (
                    <div key={p.id} className={styles.orderRow}>
                      <div className={styles.orderIcon}><CreditCard size={16} /></div>
                      <div className={styles.orderInfo}>
                        <p className={styles.orderId}>{p.method ?? "Thanh toán"}</p>
                        <p className={styles.orderDate}>{new Date(p.createdAt).toLocaleDateString("vi-VN")}</p>
                      </div>
                      <span className={`admin-badge ${["SUCCESS", "COMPLETED"].includes(p.status) ? "badge-delivered" : "badge-pending"}`}>{statusLabel(p.status)}</span>
                      <span className={styles.orderAmount}>{formatMoney(p.amount ?? 0, p.currency ?? "usd")}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "password" && (
            <div className={styles.card} style={{ maxWidth: 480 }}>
              <div className={styles.cardHeader}><h2>Đổi mật khẩu</h2></div>
              <form onSubmit={handleChangePassword} className={styles.pwForm}>
                {(["currentPassword", "newPassword", "confirmPassword"] as const).map((field) => (
                  <div key={field} className={styles.formGroup}>
                    <label className={styles.label}>
                      {field === "currentPassword" ? "Mật khẩu hiện tại" : field === "newPassword" ? "Mật khẩu mới" : "Xác nhận mật khẩu mới"}
                    </label>
                    <input
                      type="password"
                      className={styles.input}
                      value={pwForm[field]}
                      onChange={(e) => setPwForm((prev) => ({ ...prev, [field]: e.target.value }))}
                      required
                      minLength={field === "newPassword" ? 6 : undefined}
                    />
                  </div>
                ))}
                {pwMsg && (
                  <div className={`${styles.pwMsg} ${pwMsg.type === "success" ? styles.pwMsgSuccess : styles.pwMsgError}`}>
                    {pwMsg.text}
                  </div>
                )}
                <button type="submit" className={styles.submitBtn} disabled={pwLoading}>
                  {pwLoading ? "Đang lưu…" : "Đổi mật khẩu"}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
