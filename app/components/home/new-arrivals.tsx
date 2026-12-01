import { ArrivalProduct } from "@/app/lib/shopify-queries/get-new-arrivals";
import ArrivalCard from "./arrival-card";

const NewArrivals = ({ products }: { products: ArrivalProduct[] }) => {
  return (
    <section id="new-arrivals" className="bg-white scroll-mt-4">
      <h2 className="font-primary text-primary text-sm md:text-xl tracking-wide px-4 md:px-8 py-3 md:py-4">
        NEW ARRIVALS
      </h2>
      <div className="grid grid-cols-2">
        {products.map((product) => (
          <ArrivalCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default NewArrivals;
