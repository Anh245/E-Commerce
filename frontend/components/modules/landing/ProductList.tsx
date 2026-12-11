"use client";
import { useEffect, useState } from "react";
import styles from "./product-list.module.scss";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "./ProductCard";
import { Search } from "lucide-react";
import { useCategory } from "@/hooks/useCategory";

const INITIAL_CATEGORY_COUNT = 4;
const PAGE_SIZE = 12;

const ProductList = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>();
  const [showAllCategories, setShowAllCategories] = useState(false);
  const { isLoading, products, getProducts, error, meta } = useProducts();
  const { categories, getCategories } = useCategory();
  const visibleCategories = showAllCategories
    ? categories
    : categories.filter(
        (category, index) =>
          index < INITIAL_CATEGORY_COUNT || category.id === categoryId,
      );

  useEffect(() => {
    const request = new AbortController();
    void getProducts(
      {
        page,
        limit: PAGE_SIZE,
        category: categoryId,
        search: debouncedSearch || undefined,
        isActive: true,
      },
      request.signal,
    );
    return () => request.abort();
  }, [page, categoryId, debouncedSearch, getProducts]);

  useEffect(() => {
    void getCategories();
  }, [getCategories]);

  useEffect(() => {
    const query = search.trim();
    if (query === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(query);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  const handleFilterClick = (id?: string) => {
    setCategoryId(id);
    setDebouncedSearch(search.trim());
    setPage(1);
  };

  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (meta && page < meta.totalPages) setPage(page + 1);
  };

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        {/* Section header */}
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h2>Các sản phẩm của chúng tôi</h2>
            <p>Sản phẩm được chọn lọc cho mọi sở thích và dịp đặc biệt.</p>
          </div>
        </div>

        {/* Category filter pills */}
        <div
          className={`${styles.filterRow} ${showAllCategories ? styles.expanded : ""}`}
          role="group"
          aria-label="Filter products by category"
        >
          <button
            type="button"
            className={`${styles.pill} ${categoryId === undefined ? styles.pillActive : ""}`}
            aria-pressed={categoryId === undefined}
            onClick={() => handleFilterClick()}
          >
            All
          </button>
          {visibleCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`${styles.pill} ${categoryId === category.id ? styles.pillActive : ""}`}
              aria-pressed={categoryId === category.id}
              onClick={() => handleFilterClick(category.id)}
            >
              {category.name}
            </button>
          ))}
          {categories.length > INITIAL_CATEGORY_COUNT && (
            <button
              type="button"
              className={styles.pill}
              aria-expanded={showAllCategories}
              onClick={() => setShowAllCategories((expanded) => !expanded)}
            >
              {showAllCategories ? "Less" : "More"}
            </button>
          )}
        </div>

        {/* Search bar */}
        <div className={styles.searchBar}>
          <Search size={15} className={styles.searchIcon} strokeWidth={1.5} />
          <input
            type="search"
            aria-label="Search the collection"
            placeholder="Search products…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {/* Product grid */}
        {isLoading ? (
          <div className={styles.loading}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={styles.skeleton} />
            ))}
          </div>
        ) : error ? (
          <div className={styles.empty}>{error}</div>
        ) : products.length === 0 ? (
          <div className={styles.empty}>
            {debouncedSearch
              ? `No products found for "${debouncedSearch}"`
              : "No products available."}
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className={styles.pagination}>
                <button onClick={handlePrevPage} disabled={page === 1}>
                  ← Previous
                </button>
                <span className={styles.pageInfo}>
                  {page} / {meta.totalPages}
                </span>
                <button
                  onClick={handleNextPage}
                  disabled={page >= meta.totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}

        {/* Dark value-prop band */}
        <div className={styles.darkBand}>
          <div className={styles.bandInner}>
            <h3>Quality products, curated for you</h3>
            <p>
              Cửa hàng với hơn 10.000 sản phẩm chất lượng, được chọn lọc để phục
              vụ nhu cầu của bạn.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductList;
