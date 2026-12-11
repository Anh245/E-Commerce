import { PaymentService } from "@/services/api/payment.service";
import {
  ConfirmPaymentRequest,
  CreatePaymentIntentRequest,
} from "@/types/payment.type";
import { useCallback, useState } from "react";


export function usePayment() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const createPaymentIntent = useCallback(
    async (data: CreatePaymentIntentRequest): Promise<boolean> => {
      setLoading(true);
      setError(null);

      try {
        const response = await PaymentService.createPaymentIntent(data);
        // const response = await PaymentService
        if (response.success && response.data) {
          setClientSecret(response.data.clientSecret ?? null);
          setPaymentId(response.data.paymentId);

          return true;
        }

        throw new Error(response.message || " Không thể tạo giao dịch thanh toán");
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Không thể chuẩn bị thanh toán";
        setError(errorMessage);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const confirmPayment = useCallback(
    async (data: ConfirmPaymentRequest): Promise<boolean> => {
      setLoading(true);
      setError(null);

      try {
        const response = await PaymentService.confirmPayment(data);

        if (response.success) {
          return true;
        }

        throw new Error(response.message || "Không thể xác nhận thanh toán");
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Không thể xác nhận phiên thanh toán";
        setError(errorMessage);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    isLoading,
    error,
    paymentId,
    clientSecret,
    createPaymentIntent,
    confirmPayment,
  };
}
