"use client";
import { formatMoney } from "@/utils/money";

import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import CheckoutHeader from "./CheckoutHeader";
import CheckoutSteps from "./CheckoutSteps";
import styles from "./checkout.module.scss";
import { StripePaymentForm, StripePaymentProvicder } from "./StripePaymentProvicder";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { OrderService } from "@/services/api/order.service";
import { PaymentService } from "@/services/api/payment.service";
import { ProductService } from "@/services/api/product.Service";

type CodReview = {
  confirmationKey: string;
  address: string;
  lines: { productId: string; name: string; quantity: number; price: number }[];
  total: number;
};

function readPendingCod(key: string): CodReview | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? "null") as CodReview | null;
    return saved?.confirmationKey && saved.address && Array.isArray(saved.lines) ? saved : null;
  } catch {
    return null;
  }
}

export default function CheckoutClient() {
  const { items, totalPrice, clearAllCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [currency, setCurrency] = useState("vnd");
  const [clientSecret, setClientSecret] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [method, setMethod] = useState<"STRIPE" | "COD">("STRIPE");
  const [review, setReview] = useState<CodReview | null>(null);
  const [codPending, setCodPending] = useState(false);
  const submitting = useRef(false);
  const pendingOrderId = useRef("");
  const storageKey = user ? "checkout-order:" + user.id : "";
  const codStorageKey = user ? "checkout-cod:" + user.id : "";

  useEffect(() => {
    if (!isAuthenticated) router.replace("/auth/login?redirect=/checkout");
  }, [isAuthenticated, router]);

  const showError = (err: unknown) => {
    const message = !isAxiosError(err) && err instanceof Error ? err.message : null;
    setError(message || "Không xử lý được thanh toán. Vui lòng thử lại.");
  };

  const complete = async () => {
    setCompleted(true);
    await clearAllCart();
    if (storageKey) sessionStorage.removeItem(storageKey);
    if (codStorageKey) sessionStorage.removeItem(codStorageKey);
  };

  const reviewCod = async () => {
    if (submitting.current || !user || !items.length) return;
    const pending = readPendingCod(codStorageKey);
    if (pending) {
      setReview(pending);
      setCodPending(true);
      setError("");
      return;
    }
    const address = shippingAddress.trim();
    if (!address) { setError("Vui lòng nhập địa chỉ giao hàng."); return; }
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const quantities = JSON.stringify(items.map((item) => [item.product.id, item.quantity]).sort());
      try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
        if (saved?.fingerprint === quantities && saved.orderId) {
          setMethod("STRIPE");
          setError("Giỏ hàng này đã có đơn chờ thanh toán bằng thẻ. Vui lòng tiếp tục đơn đó.");
          return;
        }
      } catch { /* A stale or malformed local entry does not prevent review. */ }

      const lines = await Promise.all(items.map(async ({ product, quantity }) => {
        const fresh = await ProductService.getProductById(product.id);
        if (fresh.isActive === false || fresh.stock < quantity) {
          throw new Error(`“${fresh.name}” không còn đủ hàng. Vui lòng cập nhật giỏ hàng.`);
        }
        return { productId: fresh.id, name: fresh.name, quantity, price: fresh.price };
      }));
      setReview({
        confirmationKey: crypto.randomUUID(),
        address,
        lines,
        total: lines.reduce((total, line) => total + line.price * line.quantity, 0),
      });
    } catch (err) {
      setError(!isAxiosError(err) && err instanceof Error
        ? err.message
        : "Không tải được thông tin đơn hàng. Vui lòng kiểm tra giỏ hàng và thử lại.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const confirmCod = async () => {
    if (submitting.current || !review || !user) return;
    submitting.current = true;
    setBusy(true);
    setCodPending(true);
    setError("");
    try {
      sessionStorage.setItem(codStorageKey, JSON.stringify(review));
      const response = await OrderService.createOrder({
        paymentMethod: "COD",
        confirmationKey: review.confirmationKey,
        shippingAddress: review.address,
        items: review.lines.map(({ productId, quantity, price }) => ({ productId, quantity, price })),
      });
      if (!response.data?.id || response.data.paymentMethod !== "COD") {
        throw new Error("Chưa xác nhận được kết quả đặt hàng.");
      }
      setOrderId(response.data.id);
      setAmount(response.data.total);
      setCurrency(response.data.currency);
      await complete();
    } catch (err) {
      const status = isAxiosError(err) ? err.response?.status : undefined;
      if (status === 400 || status === 404 || status === 409) {
        sessionStorage.removeItem(codStorageKey);
        setReview(null);
        setCodPending(false);
        setError("Thông tin đơn hàng đã thay đổi hoặc không còn hợp lệ. Vui lòng xem lại trước khi xác nhận.");
      } else {
        setError("Chưa xác nhận được kết quả. Vui lòng thử xác nhận lại đơn này.");
      }
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const prepare = async () => {
    if (submitting.current || !user || !items.length) return;
    const pending = readPendingCod(codStorageKey);
    if (pending) {
      setMethod("COD");
      setReview(pending);
      setCodPending(true);
      setError("Đơn thanh toán khi nhận hàng đang chờ xác nhận kết quả.");
      return;
    }
    if (!shippingAddress.trim()) { setError("Vui lòng nhập địa chỉ giao hàng."); return; }
    submitting.current = true; setBusy(true); setError("");
    try {
      let id = pendingOrderId.current;
      const fingerprint = JSON.stringify(items.map((item) => [item.product.id, item.quantity]).sort());
      if (!id && storageKey) {
        try {
          const saved = JSON.parse(sessionStorage.getItem(storageKey) || "null");
          if (saved?.fingerprint === fingerprint && typeof saved.orderId === "string") id = saved.orderId;
        } catch { /* A malformed local cache should not block checkout. */ }
      }
      if (!id) {
        const response = await OrderService.createOrder({
          items: items.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
          shippingAddress: shippingAddress.trim(),
        });
        if (!response.data) throw new Error("Không tạo được đơn hàng.");
        id = response.data.id;
        // Retain the order before asking Stripe, so a failed intent request can be retried.
        pendingOrderId.current = id;
        if (storageKey) sessionStorage.setItem(storageKey, JSON.stringify({ orderId: id, fingerprint }));
      }
      pendingOrderId.current = id;
      setOrderId(id);
      const response = await PaymentService.createPaymentIntent({ orderId: id });
      if (!response.success) throw new Error("Không chuẩn bị được thanh toán.");
      setAmount(response.data.amount);
      setCurrency(response.data.currency);
      if (response.data.paid) { await complete(); return; }
      if (!response.data.clientSecret) throw new Error("Không nhận được phiên thanh toán.");
      setClientSecret(response.data.clientSecret);
    } catch (err) { showError(err); }
    finally { submitting.current = false; setBusy(false); }
  };

  const confirm = async (paymentIntentId: string) => {
    try {
      const response = await PaymentService.confirmPayment({ orderId, paymentIntentId });
      if (!response.success) throw new Error("Chưa xác nhận được thanh toán.");
      await complete();
    } catch (err) {
      showError(err);
      // Reopen the same intent to reconcile a payment that Stripe may already have accepted.
      setClientSecret("");
    }
  };

  if (!isAuthenticated) return null;
  return (
    <section className={styles.section}><div className={styles.container}>
      <CheckoutHeader /><CheckoutSteps currentStep={completed ? 3 : review ? 2 : 1} reviewing={method === "COD"} />
      <div className={styles.content}><div className={styles.stepContent}>
        {completed ? <div className={styles.success} role="status">
          <div className={styles.successIcon}><Check size={48} /></div>
          <h2>{method === "COD" ? "Đặt hàng thành công" : "Thanh toán thành công"}</h2>
          <p>Đơn hàng #{orderId.slice(0, 8)} đã được xác nhận.</p>
          {method === "COD" && amount !== null && <p>Số tiền cần trả khi nhận hàng: <strong>{formatMoney(amount, currency)}</strong></p>}
          <button className={styles.continueButton} onClick={() => router.push("/orders")}>Xem đơn hàng của tôi</button>
        </div> : <>
          <h2>{review ? "Kiểm tra và xác nhận đơn hàng" : "Thanh toán"}</h2>
          {!review && <>
          <fieldset className={styles.paymentChoices} disabled={busy || !!orderId}>
            <legend>Phương thức thanh toán</legend>
            <label><input type="radio" name="paymentMethod" checked={method === "STRIPE"}
              onChange={() => { setMethod("STRIPE"); setError(""); }} /> Thanh toán bằng thẻ</label>
            <label><input type="radio" name="paymentMethod" checked={method === "COD"}
              onChange={() => { setMethod("COD"); setError(""); }} /> Thanh toán khi nhận hàng</label>
          </fieldset>
          <label className={styles.shippingAddress}>Địa chỉ giao hàng
            <input value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)}
              disabled={busy || !!orderId} required autoComplete="street-address" />
          </label>
          </>}
          {error && <div role="alert" className={styles.errorMessage}>{error}</div>}
          {review ? <>
            <div className={styles.summary}>
              <p><strong>Địa chỉ giao hàng:</strong> {review.address}</p>
              <p><strong>Phương thức:</strong> Thanh toán khi nhận hàng</p>
              <ul className={styles.reviewItems}>
                {review.lines.map((line) => <li key={line.productId} className={styles.summaryRow}>
                  <span>{line.name} × {line.quantity}</span>
                  <span>{formatMoney(line.price * line.quantity)}</span>
                </li>)}
              </ul>
              <div className={styles.summaryRow}><span>Phí vận chuyển</span><span>Miễn phí</span></div>
              <div className={styles.summaryRow}><strong>Tổng tiền trả khi nhận hàng</strong><strong>{formatMoney(review.total)}</strong></div>
            </div>
            {!codPending && <button type="button" className={styles.editReview} disabled={busy}
              onClick={() => { setReview(null); setError(""); }}>Chỉnh sửa thông tin</button>}
            <button type="button" className={styles.continueButton} disabled={busy} onClick={confirmCod}>
              {busy ? "Đang xác nhận…" : "Xác nhận đặt hàng"}
            </button>
          </> : !items.length ? <p>Giỏ hàng đang trống. <button onClick={() => router.push("/cart")}>Quay lại giỏ hàng</button></p>
            : method === "COD" ? <button className={styles.continueButton} disabled={busy} onClick={reviewCod}>
              {busy ? "Đang tải thông tin…" : "Xem lại đơn hàng"}
            </button>
            : !clientSecret && <button className={styles.continueButton} disabled={busy} onClick={prepare}>
              {busy ? "Đang chuẩn bị…" : orderId ? "Thử lại thanh toán" : "Tiếp tục thanh toán"}
            </button>}
          {clientSecret && amount !== null && <StripePaymentProvicder clientSecret={clientSecret}>
            <StripePaymentForm orderId={orderId} amount={amount} currency={currency} onSuccess={confirm} onError={setError} />
          </StripePaymentProvicder>}
          {method === "STRIPE" && <div className={styles.summary}>
            <h3>Tóm tắt đơn hàng</h3>
            <div className={styles.summaryRow}><span>Sản phẩm ({items.length})</span><span>{formatMoney(amount ?? totalPrice, currency)}</span></div>
            <div className={styles.summaryRow}><span>Phí vận chuyển</span><span>Miễn phí</span></div>
            <p>Giá thanh toán được xác nhận từ đơn hàng trên máy chủ.</p>
          </div>}
        </>}
      </div></div>
    </div></section>
  );
}
