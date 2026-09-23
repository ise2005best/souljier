"use client";
import { Products } from "../lib/interfaces/products.interface";
import Link from "next/link";
import Image from "next/image";

interface ProductCardProps {
  cursor: string;
  product: Products;
  cardHeight?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  cardHeight = "h-[60vh]",
}) => {
  const { id, title, media, totalInventory, handle, variants } = product.node;

  const mainImage = media.edges[0]?.node?.image?.url ?? "";
  const hoverImage = media.edges[2]?.node?.image?.url;

  // Shopify returns amounts as strings at runtime despite the interface typing
  const price = Number(variants.edges[0]?.node?.price.amount ?? 0);
  const compareAtPrice = Number(
    variants.edges[0]?.node?.compareAtPrice?.amount ?? 0,
  );
  const currencyCode = variants.edges[0]?.node?.price.currencyCode ?? "GBP";
  const isOnSale = compareAtPrice > price;
  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: currencyCode,
    }).format(amount);

  if (!mainImage) return null;

  return (
    <div key={id}>
      <div className="w-full h-fit">
        <div className={`relative overflow-hidden ${cardHeight}`}>
          <Link href={`/product/${handle}`}>
            {/* Main Image */}
            <Image
              src={mainImage}
              alt={title}
              fill
              className={`object-cover transition-opacity duration-300 ${
                hoverImage ? "group-hover:opacity-0" : ""
              }`}
              sizes="(max-width:768px) 100vw, 33vw"
            />

            {/* Hover Image */}
            {hoverImage && totalInventory !== 0 && (
              <Image
                src={hoverImage}
                alt={`${title} hover`}
                fill
                className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                sizes="(max-width:768px) 100vw, 33vw"
              />
            )}

            {/* Sold Out Overlay */}
            {totalInventory === 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10">
                <span className="bg-red-500 text-black font-primary font-black text-xs px-3 py-1">
                  SOLD OUT
                </span>
              </div>
            )}

            {/* Bottom Info */}
            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between gap-2 px-3 py-2 opacity-100 transition-opacity duration-200 z-20">
              <div className="flex flex-1 min-w-0 flex-row items-center justify-between gap-3">
                <h2 className="font-primary text-xs md:text-sm font-bold text-black  min-w-0">
                  {title}
                </h2>
                <div className="flex md:shrink-0 flex-col items-center md:gap-2 gap-1 font-primary text-xs md:text-sm text-black">
                  <span className="font-bold">{formatPrice(price)}</span>
                  {isOnSale && (
                    <span className="line-through opacity-60">
                      {formatPrice(compareAtPrice)}
                    </span>
                  )}
                </div>
              </div>

            
              {totalInventory === 0 ? (
                <div className="bg-red-500 font-primary font-black text-black text-[9px] md:text-xs px-1 md:px-2 py-1">
                  OUT OF STOCK
                </div>
              ) : null}
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
