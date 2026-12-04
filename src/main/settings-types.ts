/** Settings types and pure normalizers. */
import { randomUUID } from 'crypto';
import type { VaultBlob, SecretsPayload } from './vault-crypto';

export type SaveMethod = 'ssh' | 'ftp' | 's3' | 'api';
export type AfterUploadFeedback = 'overlay' | 'notification' | 'window';
/** What to show after a product photo is sent. `none` copies the link and shows nothing. */
export type ShopAfterCapture = AfterUploadFeedback | 'none';
export type CaptureMode = 'region' | 'fullscreen' | 'window';
export type ShopPlatform = 'prestashop' | 'opencart' | 'wordpress';
export type ShopAspect = '3:4' | '2:3' | '4:3' | '3:2' | '1:1' | '16:9' | 'free';

const SHOP_ASPECTS: ShopAspect[] = ['3:4', '2:3', '4:3', '3:2', '1:1', '16:9', 'free'];

export interface CaptureSettings {
  defaultMode: CaptureMode;
  /** 0 = no delay; default 3 */
  delaySeconds: number;
  lastDisplayId?: number;
  lastWindowId?: string;
}

export interface UpdatesSettings {
  /** Quiet check shortly after launch (default true) */
  autoCheck: boolean;
  /** Download when an update is found (default true on Win/mac) */
  autoDownload: boolean;
}

export type ExportFormat = 'png' | 'jpg' | 'webp';
export type ExportDestination = 'upload' | 'file' | 'clipboard';

export interface ExportSettings {
  fileNameTemplate: string;
  format: ExportFormat;
  jpegQuality: number;
  webpQuality: number;
  defaultDestination: ExportDestination;
}

export interface UploadProfile {
  id: string;
  name: string;
  showInTray: boolean;
  saveMethod: SaveMethod;
  baseUrl: string;
  ssh: {
    host: string;
    port: number;
    username: string;
    privateKeyPath: string;
    destinationPath: string;
  };
  ftp: {
    host: string;
    port: number;
    username: string;
    destinationPath: string;
    secure: boolean;
  };
  s3: {
    accessKeyId: string;
    bucket: string;
    region: string;
    endpoint: string;
  };
  api: {
    endpoint: string;
  };
}

/** Connection to a PrestaShop, OpenCart, or WordPress / WooCommerce module. API key lives in the vault. */
export interface ShopProfile {
  id: string;
  name: string;
  platform: ShopPlatform;
  siteUrl: string;
  /** Crop applied when a product photo series starts. */
  aspectRatio: ShopAspect;
  /** Product id lookup is always on. These extra fields are optional. */
  lookupSku: boolean;
  lookupName: boolean;
  lookupEan: boolean;
  /** Global shortcut that opens the product-number window for this shop. Empty = none. */
  hotkey: string;
  /** Minimum saved-image height in pixels. 0 means no extra limit. */
  minHeight: number;
  /** What to show after the photo is sent to the product. */
  afterCapture: ShopAfterCapture;
}

export interface AppSettings {
  language?: string;
  afterUploadFeedback?: AfterUploadFeedback;
  watermark?: {
    enabled: boolean;
    text: string;
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
    fontSize: number;
    color: string;
    opacity: number;
  };
  /** Electron accelerators by action id; empty string = unregistered */
  hotkeys?: Record<string, string>;
  /** Capture mode defaults (also stored plaintext on disk like hotkeys) */
  capture?: CaptureSettings;
  /** Auto-update prefs (plaintext on disk; works while vault is locked) */
  updates?: UpdatesSettings;
  /** Export filename template / format (plaintext on disk) */
  export?: ExportSettings;
  activeProfileId: string;
  profiles: UploadProfile[];
  /** Shop integrations (PrestaShop / OpenCart / WordPress). Empty until the user adds one. */
  shops: ShopProfile[];
  /** Last shop tab selected in settings. */
  activeShopId: string;
  /** Close the product-number window after the id is accepted. */
  shopCloseAfterPin?: boolean;
  /** Encrypted secrets for all profiles (scrypt + AES-256-GCM) */
  vault: VaultBlob | null;
}

/** Flat settings shape expected by uploaders */
export interface RuntimeUploadSettings {
  saveMethod: SaveMethod;
  baseUrl: string;
  afterUploadFeedback?: AfterUploadFeedback;
  watermark?: AppSettings['watermark'];
  language?: string;
  ssh: UploadProfile['ssh'] & { password: string };
  ftp: UploadProfile['ftp'] & { password: string };
  s3: UploadProfile['s3'] & { secretAccessKey: string };
  api: UploadProfile['api'] & { apiKey: string };
  profileId: string;
  profileName: string;
}

export interface ProfileSecretFlags {
  sshPasswordSet: boolean;
  ftpPasswordSet: boolean;
  s3SecretSet: boolean;
  apiKeySet: boolean;
}

export interface SettingsForUi {
  language?: string;
  afterUploadFeedback?: AfterUploadFeedback;
  watermark?: AppSettings['watermark'];
  hotkeys?: Record<string, string>;
  capture?: CaptureSettings;
  updates?: UpdatesSettings;
  export?: ExportSettings;
  activeProfileId: string;
  profiles: UploadProfile[];
  shops: ShopProfile[];
  activeShopId: string;
  shopCloseAfterPin?: boolean;
  vault: {
    hasVault: boolean;
    isUnlocked: boolean;
    needsSetup: boolean;
    /** Old master-password vault awaiting one-time unlock */
    needsLegacyUnlock?: boolean;
  };
  secretFlags: Record<string, ProfileSecretFlags>;
}

/** Default global hotkey accelerators (Electron format). */
export function defaultHotkeys(): Record<string, string> {
  return {
    'capture.region': 'CommandOrControl+Shift+S',
    'capture.fullscreen': 'CommandOrControl+Shift+A',
    'capture.window': 'CommandOrControl+Shift+W',
    'capture.delayed': 'CommandOrControl+Shift+D',
    'shop.capture': '',
    'history.open': '',
    'settings.open': ''
  };
}

export function normalizeHotkeys(raw: unknown): Record<string, string> {
  const out = defaultHotkeys();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string') out[k] = v;
  }
  return out;
}

export function defaultCaptureSettings(): CaptureSettings {
  return { defaultMode: 'region', delaySeconds: 3 };
}

export function normalizeCapture(raw: unknown): CaptureSettings {
  const out = defaultCaptureSettings();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const o = raw as Record<string, unknown>;
  if (o.defaultMode === 'region' || o.defaultMode === 'fullscreen' || o.defaultMode === 'window') {
    out.defaultMode = o.defaultMode;
  }
  const delay = Number(o.delaySeconds);
  if (Number.isFinite(delay) && delay >= 0) {
    out.delaySeconds = Math.min(120, Math.floor(delay));
  }
  if (typeof o.lastDisplayId === 'number' && Number.isFinite(o.lastDisplayId)) {
    out.lastDisplayId = o.lastDisplayId;
  }
  if (typeof o.lastWindowId === 'string' && o.lastWindowId) {
    out.lastWindowId = o.lastWindowId;
  }
  return out;
}

export function defaultUpdatesSettings(): UpdatesSettings {
  return {
    autoCheck: true,
    autoDownload: process.platform !== 'linux'
  };
}

export function normalizeUpdates(raw: unknown): UpdatesSettings {
  const out = defaultUpdatesSettings();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const o = raw as Record<string, unknown>;
  if (typeof o.autoCheck === 'boolean') out.autoCheck = o.autoCheck;
  if (typeof o.autoDownload === 'boolean') out.autoDownload = o.autoDownload;
  return out;
}

export function defaultExportSettings(): ExportSettings {
  return {
    fileNameTemplate: 'screenshot-{yyyy}-{MM}-{dd}_{HH}-{mm}-{ss}',
    format: 'png',
    jpegQuality: 92,
    webpQuality: 90,
    defaultDestination: 'upload'
  };
}

export function normalizeExport(raw: unknown): ExportSettings {
  const out = defaultExportSettings();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const o = raw as Record<string, unknown>;
  if (typeof o.fileNameTemplate === 'string' && o.fileNameTemplate.trim()) {
    out.fileNameTemplate = o.fileNameTemplate.trim();
  }
  if (o.format === 'png' || o.format === 'jpg' || o.format === 'webp') {
    out.format = o.format;
  }
  const jq = Number(o.jpegQuality);
  if (Number.isFinite(jq)) out.jpegQuality = Math.max(1, Math.min(100, Math.round(jq)));
  const wq = Number(o.webpQuality);
  if (Number.isFinite(wq)) out.webpQuality = Math.max(1, Math.min(100, Math.round(wq)));
  if (o.defaultDestination === 'upload' || o.defaultDestination === 'file' || o.defaultDestination === 'clipboard') {
    out.defaultDestination = o.defaultDestination;
  }
  return out;
}

function emptySsh() {
  return { host: '', port: 22, username: '', privateKeyPath: '', destinationPath: '/uploads' };
}
function emptyFtp() {
  return { host: '', port: 21, username: '', destinationPath: '/uploads', secure: false };
}
function emptyS3() {
  return { accessKeyId: '', bucket: '', region: 'us-east-1', endpoint: '' };
}
function emptyApi() {
  return { endpoint: '' };
}

export function createEmptyProfile(name: string): UploadProfile {
  return {
    id: randomUUID(),
    name: name || 'Default',
    showInTray: true,
    saveMethod: 'ssh',
    baseUrl: 'https://mysite.com',
    ssh: emptySsh(),
    ftp: emptyFtp(),
    s3: emptyS3(),
    api: emptyApi()
  };
}

export function defaultWatermark(): NonNullable<AppSettings['watermark']> {
  return {
    enabled: false,
    text: '',
    position: 'bottom-right',
    fontSize: 24,
    color: '#ffffff',
    opacity: 0.5
  };
}

export function defaultAppSettings(): AppSettings {
  const profile = createEmptyProfile('Default');
  return {
    language: '',
    afterUploadFeedback: 'overlay',
    watermark: defaultWatermark(),
    hotkeys: defaultHotkeys(),
    capture: defaultCaptureSettings(),
    updates: defaultUpdatesSettings(),
    export: defaultExportSettings(),
    activeProfileId: profile.id,
    profiles: [profile],
    shops: [],
    activeShopId: '',
    shopCloseAfterPin: false,
    vault: null
  };
}

export function createEmptyShop(name: string): ShopProfile {
  return {
    id: randomUUID(),
    name: name || 'Shop',
    platform: 'prestashop',
    siteUrl: 'https://',
    aspectRatio: '3:4',
    lookupSku: false,
    lookupName: false,
    lookupEan: false,
    hotkey: '',
    minHeight: 0,
    afterCapture: 'overlay'
  };
}

export function normalizeShop(raw: any, fallbackName: string): ShopProfile {
  const platform: ShopPlatform =
    raw?.platform === 'opencart' || raw?.platform === 'wordpress' ? raw.platform : 'prestashop';
  const aspect: ShopAspect = SHOP_ASPECTS.includes(raw?.aspectRatio) ? raw.aspectRatio : '3:4';
  const siteUrl = typeof raw?.siteUrl === 'string' ? raw.siteUrl.trim() : 'https://';
  return {
    id: typeof raw?.id === 'string' && raw.id ? raw.id : randomUUID(),
    name: (typeof raw?.name === 'string' ? raw.name : fallbackName).trim() || fallbackName,
    platform,
    siteUrl,
    aspectRatio: aspect,
    lookupSku: raw?.lookupSku === true,
    lookupName: raw?.lookupName === true,
    lookupEan: raw?.lookupEan === true,
    hotkey: typeof raw?.hotkey === 'string' ? raw.hotkey.trim() : '',
    minHeight: normalizeMinHeight(raw?.minHeight),
    afterCapture: normalizeShopAfterCapture(raw?.afterCapture)
  };
}

function normalizeShopAfterCapture(raw: unknown): ShopAfterCapture {
  if (raw === 'notification' || raw === 'window' || raw === 'none') return raw;
  return 'overlay';
}

function normalizeMinHeight(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(20000, Math.floor(n));
}

export function normalizeShops(raw: unknown): ShopProfile[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, i) => normalizeShop(item, i === 0 ? 'Shop' : `Shop ${i + 1}`));
}

/** "3:4" → { w: 3, h: 4 }. Free crop returns null. */
export function shopAspectParts(aspect: ShopAspect): { w: number; h: number } | null {
  if (aspect === 'free') return null;
  const [wRaw, hRaw] = aspect.split(':');
  const w = Number(wRaw);
  const h = Number(hRaw);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
  return { w, h };
}

export function normalizeProfile(raw: any, fallbackName: string): UploadProfile {
  const base = createEmptyProfile(fallbackName);
  return {
    id: typeof raw?.id === 'string' && raw.id ? raw.id : base.id,
    name: (raw?.name || fallbackName).trim() || fallbackName,
    showInTray: raw?.showInTray !== false,
    saveMethod: (['ssh', 'ftp', 's3', 'api'].includes(raw?.saveMethod) ? raw.saveMethod : 'ssh') as SaveMethod,
    baseUrl: raw?.baseUrl ?? base.baseUrl,
    ssh: { ...base.ssh, ...(raw?.ssh || {}), password: undefined } as UploadProfile['ssh'],
    ftp: { ...base.ftp, ...(raw?.ftp || {}), password: undefined } as UploadProfile['ftp'],
    s3: {
      accessKeyId: raw?.s3?.accessKeyId ?? '',
      bucket: raw?.s3?.bucket ?? '',
      region: raw?.s3?.region ?? 'us-east-1',
      endpoint: raw?.s3?.endpoint ?? ''
    },
    api: { endpoint: raw?.api?.endpoint ?? '' }
  };
}

export function stripAccidentalSecrets(profile: UploadProfile): UploadProfile {
  const ssh = { ...profile.ssh } as any;
  const ftp = { ...profile.ftp } as any;
  const s3 = { ...profile.s3 } as any;
  const api = { ...profile.api } as any;
  delete ssh.password;
  delete ftp.password;
  delete s3.secretAccessKey;
  delete api.apiKey;
  return { ...profile, ssh, ftp, s3, api };
}

/** Ciphertext version: whole config (profiles + secrets), not passwords alone. */
export const CONFIG_VERSION = 2;

export interface VaultConfigPayload {
  version: typeof CONFIG_VERSION;
  language?: string;
  afterUploadFeedback?: AfterUploadFeedback;
  watermark?: AppSettings['watermark'];
  hotkeys?: Record<string, string>;
  capture?: CaptureSettings;
  updates?: UpdatesSettings;
  export?: ExportSettings;
  activeProfileId: string;
  profiles: UploadProfile[];
  shops?: ShopProfile[];
  activeShopId?: string;
  shopCloseAfterPin?: boolean;
  secrets: SecretsPayload;
}
