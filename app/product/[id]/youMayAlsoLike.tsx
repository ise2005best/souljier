import ArrivalCard from "@/app/components/home/arrival-card";
import { ArrivalProduct } from "@/app/lib/shopify-queries/get-new-arrivals";

const YouMayAlsoLike = ({ products }: { products: ArrivalProduct[] }) => {
  if (products.length === 0) return null;

  return (
    <section className="bg-white">
      <h2 className="font-primary text-primary text-sm md:text-xl tracking-wide px-4 md:px-8 py-3 md:py-4">
        YOU MAY ALSO LIKE
      </h2>
      <div className="grid grid-cols-2">
        {products.map((product) => (
          <ArrivalCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default YouMayAlsoLike;
