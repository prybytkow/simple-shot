/**
 * Shop profile session: resolve a product, pin a series, start a capture.
 */
import { app, BrowserWindow, ipcMain } from 'electron';
import {
  loadAppSettings,
  getSecretsForProfile,
  isVaultLockedBlocking,
  setActiveShop,
  ShopPlatform,
  shopAspectParts
} from '../settings-store';
import { getTranslations, resolveLanguage } from '../i18n';
import {
  fetchShopProduct,
  pingShop,
  searchShopProducts,
  ShopProduct
} from '../shops/shop-api';
import {
  endShopSeries,
  getShopSeries,
  onShopSeriesChange,
  pinShopSeries
} from '../shops/shop-series';

export interface ShopIpcDeps {
  getShopWindow: () => BrowserWindow | null;
  canStartCapture: () => boolean;
  startShopCapture: (opts: { aspect: string; minHeight: number }) => void;
  buildTrayMenu: () => void;
}

let registered = false;

function shopErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Shop request failed';
}

function publicShops() {
  const settings = loadAppSettings();
  return settings.shops.map((shop) => ({
    id: shop.id,
    name: shop.name,
    platform: shop.platform,
    siteUrl: shop.siteUrl,
    aspectRatio: shop.aspectRatio,
    lookupSku: shop.lookupSku,
    lookupName: shop.lookupName,
    lookupEan: shop.lookupEan,
    apiKeySet: !!getSecretsForProfile(shop.id).apiKey
  }));
}

export function registerShopIpc(deps: ShopIpcDeps): void {
  if (registered) return;
  registered = true;

  onShopSeriesChange((series) => {
    const win = deps.getShopWindow();
    if (win && !win.isDestroyed()) {
      win.webContents.send('shop-series-updated', series);
    }
    deps.buildTrayMenu();
  });

  ipcMain.handle('shop-state', () => {
    if (isVaultLockedBlocking()) {
      return { locked: true, shops: [], series: null, activeShopId: '' };
    }
    const settings = loadAppSettings();
    return {
      locked: false,
      shops: publicShops(),
      series: getShopSeries(),
      activeShopId: settings.activeShopId || ''
    };
  });

  ipcMain.handle('shop-ping', async (_e, payload: {
    shopId?: string;
    platform?: ShopPlatform;
    siteUrl?: string;
    apiKey?: string;
  }) => {
    if (isVaultLockedBlocking()) return { ok: false, error: 'locked' };
    const settings = loadAppSettings();
    const shop = payload?.shopId ? settings.shops.find((item) => item.id === payload.shopId) : undefined;
    const platform: ShopPlatform =
      payload?.platform === 'opencart' || payload?.platform === 'prestashop' || payload?.platform === 'wordpress'
      ? payload.platform
      : shop?.platform || 'prestashop';
    const siteUrl = (payload?.siteUrl || shop?.siteUrl || '').trim();
    const typedKey = (payload?.apiKey || '').trim();
    const apiKey = typedKey || (shop ? getSecretsForProfile(shop.id).apiKey || '' : '');
    try {
      await pingShop(platform, siteUrl, apiKey);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: shopErrorMessage(error) };
    }
  });

  ipcMain.handle('shop-resolve', async (_e, payload: { shopId?: string; productId?: string }) => {
    if (isVaultLockedBlocking()) return { ok: false, error: 'locked' };
    const settings = loadAppSettings();
    const shop = settings.shops.find((item) => item.id === payload?.shopId);
    if (!shop) return { ok: false, error: 'Shop profile was not found' };
    try {
      const product = await fetchShopProduct(shop, getSecretsForProfile(shop.id).apiKey || '', payload?.productId || '');
      return { ok: true, product };
    } catch (error) {
      return { ok: false, error: shopErrorMessage(error) };
    }
  });

  ipcMain.handle('shop-search', async (_e, payload: { shopId?: string; query?: string }) => {
    if (isVaultLockedBlocking()) return { ok: false, error: 'locked' };
    const settings = loadAppSettings();
    const shop = settings.shops.find((item) => item.id === payload?.shopId);
    if (!shop) return { ok: false, error: 'Shop profile was not found' };
    try {
      const products = await searchShopProducts(shop, getSecretsForProfile(shop.id).apiKey || '', payload?.query || '');
      return { ok: true, products };
    } catch (error) {
      return { ok: false, error: shopErrorMessage(error) };
    }
  });

  ipcMain.handle('shop-pin', async (_e, payload: { shopId?: string; productId?: string }) => {
    if (isVaultLockedBlocking()) return { ok: false, error: 'locked' };
    const settings = loadAppSettings();
    const shop = settings.shops.find((item) => item.id === payload?.shopId);
    if (!shop) return { ok: false, error: 'Shop profile was not found' };
    let product: ShopProduct;
    try {
      product = await fetchShopProduct(shop, getSecretsForProfile(shop.id).apiKey || '', payload?.productId || '');
    } catch (error) {
      return { ok: false, error: shopErrorMessage(error) };
    }
    const series = pinShopSeries({
      shopId: shop.id,
      productId: product.id,
      productName: product.name,
      sku: product.sku
    });
    return { ok: true, series };
  });

  ipcMain.handle('shop-set-active', (_e, shopId: unknown) => {
    if (typeof shopId !== 'string' || !shopId) return { ok: false };
    const ok = setActiveShop(shopId);
    if (ok) deps.buildTrayMenu();
    return { ok };
  });

  ipcMain.handle('shop-end', () => {
    endShopSeries();
    return { ok: true };
  });

  ipcMain.handle('shop-capture', () => {
    const series = getShopSeries();
    if (!series) return { ok: false, error: 'Pin a product first' };
    if (!deps.canStartCapture()) return { ok: false, error: 'A capture is already open' };
    const settings = loadAppSettings();
    const shop = settings.shops.find((item) => item.id === series.shopId);
    const parts = shop ? shopAspectParts(shop.aspectRatio) : null;
    const aspectQuery = parts ? `${parts.w},${parts.h}` : '';
    deps.startShopCapture({ aspect: aspectQuery, minHeight: shop?.minHeight || 0 });
    return { ok: true };
  });
}

export function shopCaptureLabel(): string {
  const series = getShopSeries();
  if (!series) return '';
  const settings = loadAppSettings();
  const lang = resolveLanguage(settings.language || 'system', app.getLocale());
  const t = getTranslations(lang);
  const name = series.productName || series.productId;
  const template = t.shop_captureFor || 'Capture for {name}';
  return template.replace('{name}', name);
}
