import { notFound } from "next/navigation";
import ProductComponent from "./components/product-component";
import { ProductNode } from "./lib/interfaces/products.interface";
import shopifyClient from "./lib/shopify-queries/shopify";
import { GET_PRODUCTS_QUERY } from "./graphql/getAllProducts";

// Re-fetch products from Shopify at most every 60s (ISR) instead of freezing at build time
export const revalidate = 60;

export default async function AllProductsPage() {
 const {data, errors } = await shopifyClient.request(GET_PRODUCTS_QUERY)
  const product:ProductNode = data.products

  if (errors) {
    notFound();
  }

  return <ProductComponent products={product} />;
}