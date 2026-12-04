/**
 * HTTP client for the Simple Shot shop module.
 *
 * PrestaShop, OpenCart, and WordPress / WooCommerce modules implement the same contract.
 * The desktop app does not talk to the native admin APIs.
 *
 * Module URL
 *   Store the exact API URL shown in the CMS module settings.
 *   Examples:
 *     prestashop: https://shop.example/module/simpleshot/api
 *     opencart:   https://shop.example/index.php?route=extension/simpleshot/api
 *     wordpress:  https://shop.example/wp-json/simpleshot/v1
 *
 * Auth: Authorization: Bearer <apiKey>
 *       The key is created in the module settings, not the CMS admin password.
 *
 * GET  {base}?action=ping
 *   200 { "ok": true }
 *
 * GET  {base}?action=product&id=123
 *   200 { "id": "123", "name": "Chair", "sku": "ABC" }
 *
 * GET  {base}?action=search&q=chair&by=id,sku,name,ean
 *   200 { "products": [{ "id", "name", "sku" }] }
 *
 * POST {base}?action=image
 *   multipart fields: image (file), product_id, role=cover|gallery
 *   200 { "ok": true, "role": "cover", "image_id": "5", "url": "https://..." }
 *
 * Errors: HTTP 4xx/5xx with optional JSON { "error": "message" }.
 */
import type { ShopPlatform, ShopProfile } from '../settings-types';

export type ShopImageRole = 'cover' | 'gallery';

export interface ShopProduct {
  id: string;
  name: string;
  sku: string;
}

export interface ShopImageResult {
  ok: true;
  role: ShopImageRole;
  imageId: string;
  url: string;
}

export function shopApiBase(siteUrl: string): string {
  return siteUrl.trim().replace(/\/+$/, '');
}

function withAction(base: string, params: Record<string, string>): string {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

function authHeaders(apiKey: string): Record<string, string> {
  return { Authorization: `Bearer ${apiKey}` };
}

async function readError(response: Response): Promise<string> {
  const text = await response.text();
  const snippet = text.replace(/\s+/g, ' ').trim();
  if (snippet) {
    try {
      const json = JSON.parse(snippet) as { error?: unknown; message?: unknown };
      if (typeof json.error === 'string' && json.error.trim()) return json.error.trim();
      if (typeof json.message === 'string' && json.message.trim()) return json.message.trim();
    } catch {
      /* plain text */
    }
    return snippet.slice(0, 240);
  }
  return `Shop module responded with HTTP ${response.status}`;
}

function asProduct(raw: unknown): ShopProduct | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const idRaw = o.id ?? o.product_id;
  if (idRaw == null || String(idRaw).trim() === '') return null;
  const name = typeof o.name === 'string' ? o.name : '';
  const skuRaw = o.sku ?? o.reference ?? '';
  return {
    id: String(idRaw).trim(),
    name,
    sku: typeof skuRaw === 'string' ? skuRaw : String(skuRaw || '')
  };
}

export async function pingShop(platform: ShopPlatform, siteUrl: string, apiKey: string): Promise<void> {
  const key = apiKey.trim();
  void platform;
  if (!siteUrl.trim()) throw new Error('Module URL is not configured');
  if (!key) throw new Error('API key is not configured');
  let endpoint: string;
  try {
    endpoint = withAction(shopApiBase(siteUrl), { action: 'ping' });
  } catch {
    throw new Error('Module URL is invalid');
  }
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: authHeaders(key),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(await readError(response));
}

export async function fetchShopProduct(
  shop: Pick<ShopProfile, 'platform' | 'siteUrl'>,
  apiKey: string,
  productId: string
): Promise<ShopProduct> {
  const id = productId.trim();
  const key = apiKey.trim();
  if (!id) throw new Error('Product ID is required');
  void shop.platform;
  if (!shop.siteUrl.trim()) throw new Error('Module URL is not configured');
  if (!key) throw new Error('API key is not configured');
  const endpoint = withAction(shopApiBase(shop.siteUrl), { action: 'product', id });
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: authHeaders(key),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(await readError(response));
  const json = (await response.json()) as unknown;
  const direct = asProduct(json);
  if (direct) return direct;
  if (json && typeof json === 'object' && 'product' in json) {
    const nested = asProduct((json as { product: unknown }).product);
    if (nested) return nested;
  }
  throw new Error('Shop module response did not contain a product');
}

export async function searchShopProducts(
  shop: Pick<ShopProfile, 'platform' | 'siteUrl' | 'lookupSku' | 'lookupName' | 'lookupEan'>,
  apiKey: string,
  query: string
): Promise<ShopProduct[]> {
  const q = query.trim();
  const key = apiKey.trim();
  if (!q) return [];
  void shop.platform;
  if (!shop.siteUrl.trim()) throw new Error('Module URL is not configured');
  if (!key) throw new Error('API key is not configured');
  const by = ['id'];
  if (shop.lookupSku) by.push('sku');
  if (shop.lookupName) by.push('name');
  if (shop.lookupEan) by.push('ean');
  const endpoint = withAction(shopApiBase(shop.siteUrl), {
    action: 'search',
    q,
    by: by.join(',')
  });
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: authHeaders(key),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(await readError(response));
  const json = (await response.json()) as { products?: unknown };
  const list = Array.isArray(json?.products) ? json.products : [];
  return list.map(asProduct).filter((item): item is ShopProduct => !!item);
}

export async function uploadShopImage(
  shop: Pick<ShopProfile, 'platform' | 'siteUrl'>,
  apiKey: string,
  productId: string,
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string,
  role: ShopImageRole
): Promise<ShopImageResult> {
  const key = apiKey.trim();
  void shop.platform;
  if (!shop.siteUrl.trim()) throw new Error('Module URL is not configured');
  if (!key) throw new Error('API key is not configured');
  const endpoint = withAction(shopApiBase(shop.siteUrl), { action: 'image' });
  const form = new FormData();
  const bytes = new Uint8Array(fileBuffer);
  form.append('image', new Blob([bytes], { type: mimeType || 'image/png' }), fileName);
  form.append('product_id', productId);
  form.append('role', role);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: authHeaders(key),
    body: form,
    signal: AbortSignal.timeout(60000)
  });
  if (!response.ok) throw new Error(await readError(response));
  const json = (await response.json()) as { image_id?: unknown; url?: unknown; role?: unknown };
  return {
    ok: true,
    role: json.role === 'gallery' ? 'gallery' : role,
    imageId: json.image_id != null ? String(json.image_id) : '',
    url: typeof json.url === 'string' ? json.url : ''
  };
}
