import argparse
import csv
import json
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from pathlib import Path
from urllib.parse import urlsplit


def positive_decimal(value):
    number = Decimal(value.strip())
    if not number.is_finite() or number <= 0:
        raise ValueError("expected a positive number")
    return number


def prepare(source, rates):
    seen = set()
    with source.open(encoding="utf-8-sig", newline="") as file:
        for line, row in enumerate(csv.DictReader(file), start=2):
            try:
                sku = "lazada-" + row["sku"].strip()
                name = row["title"].strip().replace("\x00", "")
                currency = row["currency"].strip().upper()
                if sku == "lazada-" or len(sku) > 50 or "\x00" in sku or not name:
                    raise ValueError("invalid SKU or title")
                if sku in seen:
                    raise ValueError("duplicate SKU")
                if currency not in rates:
                    raise ValueError(f"missing VND conversion rate for {currency}")
                price = (positive_decimal(row["final_price"]) * rates[currency]).quantize(
                    Decimal("1"), rounding=ROUND_HALF_UP
                )
                if not 1 <= price <= 999_999_999_999:
                    raise ValueError("VND price out of range")
                images = json.loads(row["image"] or "[]")
                image = images[0] if isinstance(images, list) and images else ""
                url = urlsplit(image)
                if (url.scheme, url.netloc) != ("https", "img.lazcdn.com") or not (
                    url.path.startswith(("/g/", "/collect/", "/live/")) and not url.query and not url.fragment
                ):
                    image = ""
                description = (row["product_description"] or "").replace("\x00", "").strip()
            except (AttributeError, InvalidOperation, KeyError, TypeError, ValueError) as error:
                raise ValueError(f"CSV record {line}: {error}") from error
            seen.add(sku)
            yield sku, name[:100], description, price, image


def main():
    parser = argparse.ArgumentParser(description="Prepare Lazada catalog prices in VND")
    parser.add_argument("source", type=Path)
    parser.add_argument("--rate", action="append", required=True, metavar="CCY=VND")
    parser.add_argument("--limit", type=int)
    parser.add_argument("--output", type=Path, help="New CSV file. Omit to preview only.")
    args = parser.parse_args()
    try:
        if args.limit is not None and args.limit < 1:
            raise ValueError("--limit must be positive")
        rates = {}
        for rate in args.rate:
            currency, value = rate.split("=", 1)
            rates[currency.strip().upper()] = positive_decimal(value)
        rows = list(prepare(args.source, rates))[:args.limit]
        if not rows:
            raise ValueError("no products in CSV")
        if args.output:
            with args.output.open("x", encoding="utf-8", newline="") as file:
                writer = csv.writer(file)
                writer.writerow(["sku", "name", "description", "price", "imageUrl"])
                writer.writerows(rows)
    except (InvalidOperation, OSError, ValueError, csv.Error) as error:
        parser.exit(1, f"{error}\n")
    print(f"Products prepared: {len(rows)}; without supported image: {sum(not row[4] for row in rows)}")
    for sku, name, _, price, _ in rows[:5]:
        print(f"{sku} | {price:,.0f} VND | {name}")


if __name__ == "__main__":
    main()
