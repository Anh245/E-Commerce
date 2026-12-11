"use client";
import { formatMoney } from "@/utils/money";
import React from "react";
import styles from "./cart.module.scss";
import { useCart } from "@/hooks/useCart";
import CartItem from "./CartItem";
import {
  ShoppingCart,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

const CartClient = () => {
  const router = useRouter();
  const { items, clearAllCart, totalPrice, totalItems } = useCart();
  const { isAuthenticated } = useAuth();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/checkout");
    } else {
      router.push("/checkout");
    }
  };

  const handleClearCart = async () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ giỏ hàng?")) {
      await clearAllCart();
    }
  };

  if (items.length === 0) {
    return (
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.empty}>
            <div className={styles.emptyIconCircle}>
              <ShoppingCart size={42} strokeWidth={1.5} />
            </div>
            <h2>Giỏ hàng của bạn trống</h2>
            <p>
              Có vẻ như bạn chưa thêm bất kỳ sản phẩm nào vào giỏ hàng của mình.
            </p>
            <Link href="/products" className={styles.continueButton}>
              <ArrowLeft size={16} /> Bắt đầu mua sắm
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        {/* Breadcrumb / Back */}
        <div className={styles.topBar}>
          <Link href="/products" className={styles.backLink}>
            <ArrowLeft size={15} /> Continue shopping
          </Link>
          <button
            onClick={handleClearCart}
            className={styles.clearButton}
            type="button"
          >
            <Trash2 size={14} /> Clear all
          </button>
        </div>

        {/* Header */}
        <div className={styles.header}>
          <h1>Shopping Cart</h1>
          <span className={styles.countBadge}>
            {totalItems} {totalItems === 1 ? "item" : "items"}
          </span>
        </div>

        {/* Content 2-column Grid */}
        <div className={styles.content}>
          {/* Left: Cart Items List */}
          <div className={styles.itemsList}>
            {items.map((item) => (
              <CartItem key={item.product.id} item={item} />
            ))}
          </div>

          {/* Right: Order Summary Card */}
          <div className={styles.summarySidebar}>
            <div className={styles.summaryCard}>
              <h2>Order Summary</h2>

              {/* Subtotal */}
              <div className={styles.summaryRow}>
                <span>Subtotal ({totalItems} items)</span>
                <span>{formatMoney(totalPrice)}</span>
              </div>

              {/* Shipping */}
              <div className={styles.summaryRow}>
                <span>Shipping</span>
                <span className={styles.freeBadge}>FREE</span>
              </div>

              <hr className={styles.divider} />

              {/* Total */}
              <div className={styles.totalRow}>
                <div className={styles.totalTitle}>
                  <span>Total</span>
                  <small>VAT included</small>
                </div>
                <span className={styles.finalPrice}>
                  {formatMoney(totalPrice)}
                </span>
              </div>

              {/* Checkout Button */}
              <button
                className={styles.checkoutButton}
                onClick={handleCheckout}
              >
                Proceed to Checkout <ArrowRight size={17} />
              </button>

              {/* Trust Badges */}
              <div className={styles.trustBadges}>
                <div className={styles.trustItem}>
                  <ShieldCheck size={16} />
                  <span>Secure 256-bit encryption</span>
                </div>
                <div className={styles.trustItem}>
                  <RotateCcw size={16} />
                  <span>30 days easy return policy</span>
                </div>
                <div className={styles.trustItem}>
                  <Truck size={16} />
                  <span>Fast tracked delivery</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CartClient;
