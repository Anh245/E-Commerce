"use client";
import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Star, ShieldCheck, Zap } from "lucide-react";
import styles from "./hero.module.scss";

const Hero = () => {
  return (
    <section className={styles.hero}>
      {/* Dynamic Background */}
      <div className={styles.bgGlow} />

      <div className={styles.container}>
        <div className={styles.content}>
          {/* 2026 Capsule Badge */}
          <div className={styles.pillBadge}>
            <Sparkles size={14} className={styles.sparkle} />
            <span>Bộ sưu tập chọn lọc · Xuân 2026</span>
          </div>

          {/* Main Headline */}
          <h1 className={styles.headline}>
            Định hình phong cách với <br />
            <span className={styles.gradientText}>Vẻ đẹp tối giản</span>
          </h1>

          <p className={styles.subtext}>
            Khám phá các thiết kế được chọn lọc kỹ lưỡng. Mua sắm dễ dàng với giá minh bạch và giao hàng tận nơi trên toàn thế giới.
          </p>

          {/* Action CTAs */}
          <div className={styles.actions}>
            <Link href="/products" className={styles.ctaPrimary}>
              Khám phá bộ sưu tập <ArrowRight size={17} />
            </Link>
            <Link href="/products?category=trending" className={styles.ctaGhost}>
              Sản phẩm thịnh hành
            </Link>
          </div>

          {/* Social Proof */}
          <div className={styles.socialProof}>
            <div className={styles.avatarGroup}>
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                alt="Khách hàng"
                className={styles.avatar}
              />
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
                alt="Khách hàng"
                className={styles.avatar}
              />
              <img
                src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80"
                alt="Khách hàng"
                className={styles.avatar}
              />
            </div>
            <div className={styles.proofText}>
              <div className={styles.stars}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} fill="#f59e0b" stroke="#f59e0b" />
                ))}
              </div>
              <p>Được hơn <strong>50.000</strong> khách hàng trên toàn thế giới yêu thích</p>
            </div>
          </div>
        </div>

        {/* Hero Visual / Glass Card Showcase */}
        <div className={styles.visual}>
          <div className={styles.mainCard}>
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&auto=format&fit=crop&q=80"
              alt="Thời trang tối giản cao cấp"
              className={styles.heroImg}
            />
            {/* Floating Glass Pill 1 */}
            <div className={`${styles.glassBadge} ${styles.badgeTop}`}>
              <Zap size={16} className={styles.badgeIcon} />
              <div>
                <strong>Ưu đãi chớp nhoáng 2026</strong>
                <small>Số lượng có hạn</small>
              </div>
            </div>

            {/* Floating Glass Pill 2 */}
            <div className={`${styles.glassBadge} ${styles.badgeBottom}`}>
              <ShieldCheck size={16} className={styles.badgeIconGreen} />
              <div>
                <strong>100% chính hãng</strong>
                <small>Chất lượng chế tác đã được kiểm chứng</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
