BEGIN;
-- The existing production catalog was already converted to whole VND amounts.
ALTER TABLE "products" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'vnd',
  ALTER COLUMN "price" TYPE DECIMAL(14, 2);
ALTER TABLE "orders" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'usd',
  ALTER COLUMN "totalAmount" TYPE DECIMAL(14, 2);
-- Existing payments are the source of truth for an order's historical currency.
UPDATE "orders" AS o
SET "currency" = p."currency"
FROM "payments" AS p
WHERE p."orderId" = o.id AND o."currency" IS DISTINCT FROM p."currency";
ALTER TABLE "orders" ALTER COLUMN "currency" SET DEFAULT 'vnd';
ALTER TABLE "orderItems" ALTER COLUMN "price" TYPE DECIMAL(14, 2);
ALTER TABLE "payments" ALTER COLUMN "amount" TYPE DECIMAL(14, 2),
  ALTER COLUMN "currency" SET DEFAULT 'vnd';
COMMIT;
