"use client";

import React from "react";
import styles from "./checkout.module.scss";
export default function CheckoutHeader() {
  return (
    <div className={styles.header}>
      <h1>Kết thúc mua sắm</h1>
      <p>Đã hoàn thành việc mua sắm</p>
    </div>
  );
}
