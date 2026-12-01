/* eslint-disable @next/next/no-img-element -- images come straight from Shopify's CDN; next/image optimisation timed out on the large source PNGs */
import Image from "next/image";
import Link from "next/link";
import { ArrivalProduct } from "@/app/lib/shopify-queries/get-new-arrivals";

// Shopify's CDN resizes on the fly, so we never ship the multi-MB originals
const shopifyImage = (url: string, width: number) => {
  const u = new URL(url);
  u.searchParams.set("width", String(width));
  return u.toString();
};

const shopifySrcSet = (url: string) =>
  [480, 800, 1200].map((w) => `${shopifyImage(url, w)} ${w}w`).join(", ");

const ImageComingSoon = () => (
  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#f4f4f2]">
    <Image
      src="/assets/LOGO26.png"
      alt=""
      width={56}
      height={71}
      className="w-8 md:w-12 h-auto"
    />
    <span className="font-primary text-[8px] md:text-[11px] tracking-widest text-primary/80">
      IMAGE COMING SOON
    </span>
  </div>
);

const ArrivalCard = ({ product }: { product: ArrivalProduct }) => {
  const { title, handle, images, totalInventory } = product;
  const [mainImage, hoverImage] = images;
  const isSoldOut = totalInventory <= 0;

  return (
    <Link href={`/product/${handle}`} className="group block">
      {/* Same heights as the original ProductCard: 35vh mobile, 60vh desktop */}
      <div className="relative h-[35vh] md:h-[60vh] overflow-hidden bg-white">
        {mainImage ? (
          <>
            <img
              src={shopifyImage(mainImage, 800)}
              srcSet={shopifySrcSet(mainImage)}
              sizes="50vw"
              alt={title}
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
                hoverImage ? "group-hover:opacity-0" : ""
              }`}
            />
            {hoverImage && (
              <img
                src={shopifyImage(hoverImage, 800)}
                srcSet={shopifySrcSet(hoverImage)}
                sizes="50vw"
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <ImageComingSoon />
        )}

        {isSoldOut && (
          <span className="absolute top-3 left-3 bg-secondary text-white font-primary text-[8px] md:text-[10px] tracking-widest px-2 py-1">
            SOLD OUT
          </span>
        )}
      </div>
    </Link>
  );
};

export default ArrivalCard;
