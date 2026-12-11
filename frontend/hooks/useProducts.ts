import { ProductService } from "@/services/api/product.Service";
import {
  Product,
  ProductQueryParams,
  ProductsResponse,
} from "@/types/product.types";
import { useCallback, useState } from "react";

export function useProducts() {
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [product, setProduct] = useState<Product | null>(null);

  const getProducts = useCallback(
    async (params?: ProductQueryParams, signal?: AbortSignal): Promise<ProductsResponse | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await ProductService.getProducts(params, signal);
        if (signal?.aborted) return null;
        setProducts(response.data);
        setMeta(response.meta);
        return response;
      } catch {
        if (!signal?.aborted) setError("Unable to load products. Please try again.");
        return null;
      } finally {
        if (!signal?.aborted) setIsLoading(false);
      }
    },
    [],
  );
  const getProduct = useCallback(
    async (id: string): Promise<Product | null> => {
      if (!id) return null;

      setIsLoading(true);
      setError(null);
      try {
        const response = await ProductService.getProductById(id);

        if (response) {
          setProduct(response);
          return response;
        }

        throw new Error("Product not found");
      } catch (error) {
        const messsage = "Failed to load product" + error;

        setError(messsage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return { isLoading, products, getProducts, error, meta, getProduct, product };
}
