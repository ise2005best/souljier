import { adminRequest } from "./shopify-admin";

export interface ArrivalProduct {
  id: string;
  title: string;
  handle: string;
  status: "ACTIVE" | "DRAFT";
  totalInventory: number;
  price: number;
  compareAtPrice: number | null;
  currencyCode: string;
  images: string[];
}

// Drafts show locally and on Vercel preview deploys (this redesign branch), never in production
const INCLUDE_DRAFTS = process.env.VERCEL_ENV !== "production";

// Products listed here lead the grid in this order; everything else follows, newest first
const PINNED_HANDLES = ["brown-viper-shirt", "souljier-green-midnight-veil-dress"];

const pinnedRank = (handle: string) => {
  const i = PINNED_HANDLES.indexOf(handle);
  return i === -1 ? PINNED_HANDLES.length : i;
};

const NEW_ARRIVALS_QUERY = `
  query NewArrivals($query: String!) {
    shop { currencyCode }
    products(first: 20, query: $query, sortKey: CREATED_AT, reverse: true) {
      edges {
        node {
          id
          title
          handle
          status
          totalInventory
          variants(first: 1) {
            edges { node { price compareAtPrice } }
          }
          media(first: 2) {
            edges { node { ... on MediaImage { image { url } } } }
          }
        }
      }
    }
  }
`;

interface NewArrivalsResponse {
  shop: { currencyCode: string };
  products: {
    edges: {
      node: {
        id: string;
        title: string;
        handle: string;
        status: "ACTIVE" | "DRAFT";
        totalInventory: number;
        variants: { edges: { node: { price: string; compareAtPrice: string | null } }[] };
        media: { edges: { node: { image?: { url: string } } }[] };
      };
    }[];
  };
}

export async function getNewArrivals(): Promise<ArrivalProduct[]> {
  const data = await adminRequest<NewArrivalsResponse>(NEW_ARRIVALS_QUERY, {
    query: INCLUDE_DRAFTS ? "status:active OR status:draft" : "status:active",
  });

  const products = data.products.edges.map(({ node }) => {
    const variant = node.variants.edges[0]?.node;
    return {
      id: node.id,
      title: node.title,
      handle: node.handle,
      status: node.status,
      totalInventory: node.totalInventory,
      price: Number(variant?.price ?? 0),
      compareAtPrice: variant?.compareAtPrice ? Number(variant.compareAtPrice) : null,
      currencyCode: data.shop.currencyCode,
      // Non-image media (videos, 3D) come back as empty nodes, so filter them out
      images: node.media.edges.flatMap(({ node: m }) => (m.image ? [m.image.url] : [])),
    };
  });

  // Array.sort is stable, so unpinned products keep their newest-first order
  return products.sort((a, b) => pinnedRank(a.handle) - pinnedRank(b.handle));
}
