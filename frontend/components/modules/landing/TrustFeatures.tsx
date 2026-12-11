"use client";
import React from "react";
import { Truck, ShieldCheck, RotateCcw, Headphones } from "lucide-react";
import styles from "./trust-features.module.scss";

const FEATURES = [
  {
    icon: Truck,
    title: "Miễn phí vận chuyển",
    desc: "Đơn hàng được miễn phí vận chuyển.",
    color: "#6366f1",
    bgColor: "#eef2ff",
  },
  {
    icon: ShieldCheck,
    title: "Thanh toán an toàn 100%",
    desc: "Giao dịch qua Stripe, Apple Pay và các loại thẻ phổ biến đều được mã hóa.",
    color: "#10b981",
    bgColor: "#ecfdf5",
  },
  {
    icon: RotateCcw,
    title: "Đổi trả dễ dàng trong 30 ngày",
    desc: "Đổi hoặc trả hàng dễ dàng nếu bạn chưa hài lòng.",
    color: "#f59e0b",
    bgColor: "#fffbeb",
  },
  {
    icon: Headphones,
    title: "Hỗ trợ ưu tiên 24/7",
    desc: "Đội ngũ chăm sóc khách hàng luôn sẵn sàng hỗ trợ bạn.",
    color: "#ec4899",
    bgColor: "#fdf2f8",
  },
];

export default function TrustFeatures() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.grid}>
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className={styles.item}>
                <div
                  className={styles.iconCircle}
                  style={{ background: item.bgColor, color: item.color }}
                >
                  <Icon size={24} strokeWidth={1.8} />
                </div>
                <div className={styles.textGroup}>
                  <h4 className={styles.title}>{item.title}</h4>
                  <p className={styles.desc}>{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
