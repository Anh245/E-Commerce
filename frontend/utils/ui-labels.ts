const statusLabels: Record<string, string> = {
  PENDING: "Đang chờ",
  PROCESSING: "Đang xử lý",
  SHIPPED: "Đã gửi hàng",
  DELIVERED: "Đã giao hàng",
  CANCELLED: "Đã hủy",
  SUCCESS: "Thành công",
  COMPLETED: "Hoàn tất",
  FAILED: "Thất bại",
  REFUNDED: "Đã hoàn tiền",
};

export function statusLabel(status: string): string {
  return statusLabels[status] ?? "Không rõ trạng thái";
}

export function orderFilterLabel(status: string): string {
  return status === "All" ? "Tất cả" : statusLabel(status);
}
