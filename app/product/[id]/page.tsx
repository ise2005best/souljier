import { notFound } from "next/navigation";
import CartModal from "@/app/components/cart-modal";
import { getProduct } from "@/app/lib/shopify-queries/get-product";
import { getNewArrivals } from "@/app/lib/shopify-queries/get-new-arrivals";
import { shopifyImage } from "@/app/lib/shopify-image";
import ProductGallery from "./product-gallery";
import PurchaseBar from "./purchase-bar";
import YouMayAlsoLike from "./youMayAlsoLike";
import PreOrderModal from "./pre-order-modal";

// Cache each product page and refresh from Shopify at most every 60s (same as the home page)
export const revalidate = 60;

// Nothing pre-built at deploy time: each product page renders on first visit, then is cached
export async function generateStaticParams() {
  return [];
}

const RELATED_COUNT = 2;

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, arrivals] = await Promise.all([getProduct(id), getNewArrivals()]);

  if (!product) notFound();

  const related = arrivals.filter((p) => p.handle !== product.handle).slice(0, RELATED_COUNT);

  return (
    <main className="bg-white">
      {/* The bar is sticky inside this wrapper, so it floats over the images
          and then settles at the end instead of covering "You may also like" and the footer */}
      <div className="relative md:pb-6">
        <ProductGallery images={product.images} title={product.title} />
        <PurchaseBar product={product} />
      </div>
      <YouMayAlsoLike products={related} />
      <CartModal />
      {/* key: remount per product so the notice shows again when moving between pre-order items */}
      {product.isPreOrder && <PreOrderModal key={product.handle} />}
    </main>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) return { title: "Product Not Found" };

  const image = product.images[0];
  return {
    title: `${product.title} Souljier Store`,
    description: product.description,
    openGraph: {
      title: product.title,
      description: product.description,
      images: image ? [shopifyImage(image.url, 1200)] : [],
    },
    alternates: {
      canonical: `https://souljier.com/product/${id}`,
    },
  };
}
