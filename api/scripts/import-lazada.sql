-- Run from the directory containing lazada-ready.csv.
\set ON_ERROR_STOP on
BEGIN;

CREATE TEMP TABLE lazada_import (
  sku text PRIMARY KEY CHECK (sku LIKE 'lazada-%' AND length(sku) <= 50),
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  description text,
  price numeric NOT NULL CHECK (price = trunc(price) AND price BETWEEN 1 AND 999999999999),
  "imageUrl" text
) ON COMMIT DROP;

\copy lazada_import (sku, name, description, price, "imageUrl") FROM 'lazada-ready.csv' WITH (FORMAT csv, HEADER true)

SELECT EXISTS (
  SELECT FROM "categories" WHERE slug = :'category_slug' AND "isActive"
) AS category_exists \gset
\if :category_exists
  INSERT INTO "products" (id, sku, name, description, price, currency, stock, "imageUrl",
                          "isActive", "categoryId", "createdAt", "updatedAt")
  SELECT gen_random_uuid()::text, src.sku, src.name, COALESCE(src.description, ''),
         src.price, 'vnd', 0, src."imageUrl", true, cat.id, now(), now()
  FROM lazada_import AS src
  CROSS JOIN "categories" AS cat
  WHERE cat.slug = :'category_slug' AND cat."isActive"
  ON CONFLICT (sku) DO NOTHING;
  \echo Products inserted: :ROW_COUNT
  COMMIT;
\else
  \echo Active category not found
  ROLLBACK;
  DO $$ BEGIN RAISE EXCEPTION 'Select an active category slug'; END $$;
\endif
