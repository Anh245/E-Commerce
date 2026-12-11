"use client";
import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Compass } from "lucide-react";
import styles from "./trend-banner.module.scss";

export default function TrendBanner() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.banner}>
          {/* Glass background gradient */}
          <div className={styles.glow1} />
          <div className={styles.glow2} />

          <div className={styles.inner}>
            <div className={styles.content}>
              <div className={styles.badge}>
                <Sparkles size={14} /> Điểm nhấn theo mùa · 2026
              </div>
              <h2 className={styles.title}>
                Nâng tầm phong cách sống với <br />
                <em>Vẻ thanh lịch tối giản</em>
              </h2>
              <p className={styles.desc}>
                Khám phá các sản phẩm thiết yếu với thiết kế hiện đại, được chế tác tỉ mỉ và giao tận nơi trên toàn thế giới.
              </p>

              <div className={styles.actionGroup}>
                <Link href="/products" className={styles.shopBtn}>
                  Mua sản phẩm thịnh hành <ArrowRight size={16} />
                </Link>
                <Link href="/products" className={styles.secondaryBtn}>
                  <Compass size={16} /> Khám phá tất cả sản phẩm
                </Link>
              </div>
            </div>

            <div className={styles.visual}>
              <div className={styles.glassCard}>
                <div className={styles.imageOverlay} />
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=80"
                  alt="Thiết kế tối giản"
                  className={styles.bannerImg}
                />
                <div className={styles.floatingBadge}>
                  <strong>HÀNG MỚI</strong>
                  <span>Bộ sưu tập Xuân 2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
