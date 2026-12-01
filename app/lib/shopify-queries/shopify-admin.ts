// Server-only Shopify Admin API client.
// The Storefront API never returns draft products, so anything that needs drafts goes through here.
// Auth uses the app's client credentials grant; tokens last ~24h, so we cache one per server instance.

const STORE_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN!.replace(/^https?:\/\//, "");
const API_VERSION = process.env.SHOPIFY_API_VERSION!;

// Drafts show locally and on Vercel preview deploys (this redesign branch), never in production
export const INCLUDE_DRAFTS = process.env.VERCEL_ENV !== "production";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAdminToken(): Promise<string> {
  // Refresh a minute early so a token never expires mid-request
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.value;
  }

  const res = await fetch(`https://${STORE_DOMAIN}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.CLIENT_ID!,
      client_secret: process.env.CLIENT_SECRET!,
    }),
  });

  if (!res.ok) {
    throw new Error(`Shopify admin token request failed: ${res.status}`);
  }

  const { access_token, expires_in } = (await res.json()) as {
    access_token: string;
    expires_in: number;
  };
  cachedToken = { value: access_token, expiresAt: Date.now() + expires_in * 1000 };
  return access_token;
}

export async function adminRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const token = await getAdminToken();
  const res = await fetch(
    `https://${STORE_DOMAIN}/admin/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": token,
      },
      body: JSON.stringify({ query, variables }),
    },
  );

  const json = (await res.json()) as { data?: T; errors?: unknown };
  if (!res.ok || json.errors || !json.data) {
    throw new Error(`Shopify admin request failed: ${JSON.stringify(json.errors ?? res.status)}`);
  }
  return json.data;
}
