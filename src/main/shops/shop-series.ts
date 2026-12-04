/**
 * In-memory product photo series.
 * The first successful shot is the cover; every later shot in the same series is gallery.
 */
import type { ShopImageRole } from './shop-api';

export interface ShopSeries {
  shopId: string;
  productId: string;
  productName: string;
  sku: string;
  /** Successful uploads in this series. 0 means the next shot is the cover. */
  sentCount: number;
}

type SeriesListener = (series: ShopSeries | null) => void;

let series: ShopSeries | null = null;
let listener: SeriesListener | null = null;

export function onShopSeriesChange(fn: SeriesListener): void {
  listener = fn;
}

function emit(): void {
  if (listener) listener(series);
}

export function getShopSeries(): ShopSeries | null {
  return series;
}

export function nextShopImageRole(current: ShopSeries | null = series): ShopImageRole {
  return current && current.sentCount > 0 ? 'gallery' : 'cover';
}

export function pinShopSeries(next: Omit<ShopSeries, 'sentCount'>): ShopSeries {
  series = { ...next, sentCount: 0 };
  emit();
  return series;
}

export function noteShopImageSent(): ShopSeries | null {
  if (!series) return null;
  series = { ...series, sentCount: series.sentCount + 1 };
  emit();
  return series;
}

export function endShopSeries(): void {
  series = null;
  emit();
}
