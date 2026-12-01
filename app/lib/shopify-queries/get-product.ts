import { cache } from "react";
import { adminRequest, INCLUDE_DRAFTS } from "./shopify-admin";
import { PRE_ORDER_HANDLES } from "../pre-order";

export interface ProductImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  price: number;
  compareAtPrice: number | null;
  availableForSale: boolean;
  /** null when Shopify isn't tracking stock for this variant (no cap on quantity) */
  inventoryQuantity: number | null;
}

export interface ProductDetail {
  id: string;
  title: string;
  handle: string;
  vendor: string;
  description: string;
  details: string[];
  careGuide: string[];
  isPreOrder: boolean;
  currencyCode: string;
  images: ProductImage[];
  variants: ProductVariant[];
}

const PRODUCT_QUERY = `
  query Product($handle: String!) {
    shop { currencyCode }
    productByIdentifier(identifier: { handle: $handle }) {
      id
      title
      handle
      vendor
      status
      description
      details: metafield(namespace: "custom", key: "product_details") { value }
      careGuide: metafield(namespace: "custom", key: "care_guide") { value }
      variants(first: 50) {
        edges {
          node {
            id
            title
            price
            compareAtPrice
            availableForSale
            inventoryQuantity
            inventoryPolicy
            inventoryItem { tracked }
          }
        }
      }
      media(first: 30) {
        edges {
          node {
            ... on MediaImage { alt image { url width height } }
          }
        }
      }
    }
  }
`;

interface ProductResponse {
  shop: { currencyCode: string };
  productByIdentifier: {
    id: string;
    title: string;
    handle: string;
    vendor: string;
    status: "ACTIVE" | "DRAFT" | "ARCHIVED";
    description: string;
    details: { value: string } | null;
    careGuide: { value: string } | null;
    variants: {
      edges: {
        node: {
          id: string;
          title: string;
          price: string;
          compareAtPrice: string | null;
          availableForSale: boolean;
          inventoryQuantity: number | null;
          inventoryPolicy: "DENY" | "CONTINUE";
          inventoryItem: { tracked: boolean };
        };
      }[];
    };
    media: {
      edges: { node: { alt?: string | null; image?: { url: string; width: number; height: number } } }[];
    };
  } | null;
}

// Zero-width characters sneak in when copy is pasted into Shopify; they render as stray gaps
const clean = (s: string) => s.replace(/[\u200B-\u200D\u2060\uFEFF]/g, "").trim();

// List metafields (product_details, care_guide) are stored as a JSON array string
const parseList = (value: string | undefined): string[] => {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    const items = Array.isArray(parsed) ? parsed.map((s) => clean(String(s))) : [clean(value)];
    return items.filter(Boolean);
  } catch {
    return [clean(value)].filter(Boolean);
  }
};

// cache() dedupes the call between generateMetadata and the page within one request
export const getProduct = cache(async (handle: string): Promise<ProductDetail | null> => {
  const data = await adminRequest<ProductResponse>(PRODUCT_QUERY, { handle });
  const p = data.productByIdentifier;

  const isVisible = p && (p.status === "ACTIVE" || (INCLUDE_DRAFTS && p.status === "DRAFT"));
  if (!isVisible) return null;

  return {
    id: p.id,
    title: p.title,
    handle: p.handle,
    vendor: p.vendor,
    description: p.description,
    details: parseList(p.details?.value),
    careGuide: parseList(p.careGuide?.value),
    isPreOrder: PRE_ORDER_HANDLES.includes(p.handle),
    currencyCode: data.shop.currencyCode,
    images: p.media.edges.flatMap(({ node }) =>
      node.image ? [{ ...node.image, alt: node.alt || p.title }] : [],
    ),
    variants: p.variants.edges.map(({ node: v }) => ({
      id: v.id,
      title: v.title,
      price: Number(v.price),
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
      availableForSale: v.availableForSale,
      // Only cap quantity when Shopify tracks stock and won't oversell
      inventoryQuantity:
        v.inventoryItem.tracked && v.inventoryPolicy === "DENY" ? (v.inventoryQuantity ?? 0) : null,
    })),
  };
});
