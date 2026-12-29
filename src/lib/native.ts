// Bridges to Android (Capacitor). Every function also works on the plain web.

import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();

export interface SharedPayload {
  kind: 'text' | 'image';
  text?: string;
  dataUrl?: string;
}

interface ShareInPlugin {
  addListener(event: 'shared', cb: (data: SharedPayload) => void): Promise<PluginListenerHandle>;
}

const ShareIn = registerPlugin<ShareInPlugin>('ShareIn');

/** Text or screenshots shared into the app from SMS, Messenger, WhatsApp, Gallery… */
export function listenForShares(cb: (data: SharedPayload) => void): () => void {
  if (!isNative) return () => {};
  const handle = ShareIn.addListener('shared', cb);
  return () => {
    void handle.then((h) => h.remove());
  };
}

export async function readClipboard(): Promise<string> {
  if (isNative) {
    const { Clipboard } = await import('@capacitor/clipboard');
    const r = await Clipboard.read();
    return typeof r.value === 'string' && !r.type?.startsWith('image') ? r.value : '';
  }
  return navigator.clipboard.readText();
}

export async function writeClipboard(text: string): Promise<void> {
  if (isNative) {
    const { Clipboard } = await import('@capacitor/clipboard');
    await Clipboard.write({ string: text });
    return;
  }
  await navigator.clipboard.writeText(text);
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function shareText(title: string, text: string): Promise<ShareOutcome> {
  try {
    if (isNative) {
      const { Share } = await import('@capacitor/share');
      await Share.share({ title, text, dialogTitle: title });
      return 'shared';
    }
    if (navigator.share) {
      await navigator.share({ title, text });
      return 'shared';
    }
    await writeClipboard(text);
    return 'copied';
  } catch (e) {
    const name = (e as { name?: string; message?: string })?.name ?? '';
    const msg = String((e as { message?: string })?.message ?? '');
    if (name === 'AbortError' || /cancel/i.test(msg)) return 'cancelled';
    try {
      await writeClipboard(text);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
}

export async function onBackButton(cb: () => void): Promise<() => void> {
  if (!isNative) return () => {};
  const { App } = await import('@capacitor/app');
  const h = await App.addListener('backButton', cb);
  return () => void h.remove();
}

export async function exitApp(): Promise<void> {
  if (!isNative) return;
  const { App } = await import('@capacitor/app');
  await App.exitApp();
}

export function setSystemBars(dark: boolean): void {
  if (!isNative) return;
  SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
}

/** Open a link outside the app (system browser on Android). */
export function openExternal(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer');
}
