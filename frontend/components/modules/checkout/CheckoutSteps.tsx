"use client";

import React from "react";
import styles from "./checkout.module.scss";
import { Check } from "lucide-react";

export default function CheckoutSteps({
  currentStep,
  reviewing = false,
}: {
  currentStep: number;
  reviewing?: boolean;
}) {
  const steps = [
    { number: 1, title: "Thanh toán" },
    { number: 2, title: reviewing ? "Xác nhận" : "Đang xử lý" },
    { number: 3, title: "Hoàn thành" },
  ];

  return (
    <div className={styles.steps}>
      {steps.map((step, index) => (
        <div key={index} className={styles.stepWrapper}>
          <div
            className={`${styles.step} ${currentStep >= step.number ? styles.active : ""} ${currentStep > step.number ? styles.stepCompleted : ""}`}
          >
            <div className={styles.stepNumber}>
              {currentStep > step.number ? (
                <Check size={20} strokeWidth={3} />
              ) : (
                step.number
              )}
            </div>
            <span className={styles.stepTitle}>{step.title}</span>
          </div>
          {index < steps.length - 1 && <div className={styles.stepLine}></div>}
        </div>
      ))}
    </div>
  );
}
