"use client";

import React from "react";
import styles from "./footer.module.scss";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.content}>
          {/* Brand */}
          <div className={styles.brand}>
            <h3>STOREFRONT</h3>
            <span className={styles.tagline} />
            <p>
              Điểm đến hàng đầu cho các sản phẩm chất lượng. Chúng tôi tuyển
              chọn kỹ lưỡng những sản phẩm ưu việt nhất để đáp ứng mọi nhu cầu
              của bạn.
            </p>
          </div>

          {/* Shop */}
          <div className={styles.section}>
            <h4>Mua sắm</h4>
            <ul>
              <li>
                <Link href="/">Tất cả sản phẩm</Link>
              </li>
              <li>
                <Link href="/">Danh mục</Link>
              </li>
              <li>
                <Link href="/">Hàng mới</Link>
              </li>
              <li>
                <Link href="/">Ưu đãi</Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className={styles.section}>
            <h4>Hỗ trợ</h4>
            <ul>
              <li>
                <Link href="/">Trung tâm hỗ trợ</Link>
              </li>
              <li>
                <Link href="/">Liên hệ</Link>
              </li>
              <li>
                <Link href="/">Thông tin cửa hàng</Link>
              </li>
              <li>
                <Link href="/">Đổi trả</Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className={styles.section}>
            <h4>Về Công ty</h4>
            <ul>
              <li>
                <Link href="/">Về chúng tôi</Link>
              </li>
              <li>
                <Link href="/">Chính sách bảo mật</Link>
              </li>
              <li>
                <Link href="/">Điều khoản dịch vụ</Link>
              </li>
              <li>
                <Link href="/">Cơ hội nghề nghiệp</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} STOREFRONT. Bảo lưu mọi quyền.</p>
          <div className={styles.legal}>
            <Link href="/">Quyền riêng tư</Link>
            <Link href="/">Điều khoản</Link>
            <Link href="/">Cookie</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
