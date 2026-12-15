'use client';

import { browserLang, msg } from './messages';

/** Appels de l'API depuis le navigateur : toujours sur le domaine du site (/api/…), relayés vers le serveur. */
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const lang = browserLang();
    const err = new Error(msg(data.error || `Erreur ${res.status}`, lang));
    err.status = res.status;
    err.details = Array.isArray(data.details) ? data.details.map((d) => msg(d.message || String(d), lang)) : [];
    throw err;
  }
  return data;
}

/** Envoi d'un fichier directement au serveur (jusqu'à 10 Mo), avec un jeton personnel de 10 minutes. */
let tokenCache = null;
export async function uploadFile(path, file, fields = {}) {
  if (!tokenCache || tokenCache.until < Date.now() + 30000) {
    const t = await api('/member/upload-token');
    tokenCache = { ...t, until: Date.now() + t.expiresInSeconds * 1000 };
  }
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  form.append('file', file);
  const res = await fetch(`${tokenCache.uploadUrl}${path}`, { method: 'POST', headers: { Authorization: `Bearer ${tokenCache.token}` }, body: form });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) tokenCache = null;
  if (!res.ok) throw new Error(msg(data.error || `Erreur ${res.status}`, browserLang()));
  return data;
}

export const errorText = (e) => [e.message, ...(e.details || [])].filter(Boolean).join(' — ');

export function setLangCookie(lang) {
  document.cookie = `lang=${lang === 'en' ? 'en' : 'fr'}; path=/; max-age=31536000; samesite=lax; secure`;
}
