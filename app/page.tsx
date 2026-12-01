import HeroVideo from "./components/home/hero-video";
import NewArrivals from "./components/home/new-arrivals";
import ShopByCategory from "./components/home/shop-by-category";
import CartModal from "./components/cart-modal";
import { getNewArrivals } from "./lib/shopify-queries/get-new-arrivals";

// Re-fetch products from Shopify at most every 60s (ISR) instead of freezing at build time
export const revalidate = 60;

export default async function HomePage() {
  const products = await getNewArrivals();

  return (
    <main>
      <HeroVideo />
      <NewArrivals products={products} />
      <ShopByCategory />
      <CartModal />
    </main>
  );
}
