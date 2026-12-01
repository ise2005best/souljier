import Image from "next/image";
import Link from "next/link";

// TODO: point these at real collection pages once they exist
const CATEGORIES = [
  { label: "MEN", href: "#new-arrivals" },
  { label: "WOMEN", href: "#new-arrivals" },
];

const ShopByCategory = () => {
  return (
    <section className="relative w-full aspect-4/3 md:aspect-1600/835 overflow-hidden">
      <Image
        src="/assets/editorial-hotel.jpg"
        alt="Souljier campaign"
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 flex items-center justify-center gap-6 md:gap-14">
        {CATEGORIES.map(({ label, href }) => (
          <Link
            key={label}
            href={href}
            className="bg-white text-primary font-primary text-[10px] md:text-sm tracking-widest px-6 py-3 md:px-12 md:py-4 hover:bg-primary hover:text-white transition-colors"
          >
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
};

export default ShopByCategory;
