// Who is logged in, the cart and the wishlist.
// Cart: kept in the browser, and also saved to the database when logged in.
import { api } from '../api/client.js';

const KEY = 'shopease_cart';
const BOOT_KEY = 'shopease_boot';

// A short-lived copy (this tab only) of who is logged in plus the shop's menu and settings.
// Pages draw from it at once instead of waiting for the server on every click.
export function readBoot() {
  try { return JSON.parse(sessionStorage.getItem(BOOT_KEY)); } catch { return null; }
}
export function saveBoot(data) {
  try { sessionStorage.setItem(BOOT_KEY, JSON.stringify(data)); } catch { /* private mode */ }
}
export function clearBoot() {
  try { sessionStorage.removeItem(BOOT_KEY); } catch { /* private mode */ }
}

export const state = { user: null, wishlist: new Set() };

function readLocal() {
  try {
    const items = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(items) ? items : [];
  } catch { return []; }
}
let cart = readLocal();

function writeLocal() {
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* private mode */ }
  document.dispatchEvent(new Event('cart-changed'));
}

export const getCart = () => cart.map((item) => ({ ...item }));
export const cartCount = () => cart.reduce((sum, item) => sum + item.quantity, 0);

export async function setCart(items) {
  cart = items;
  writeLocal();
  if (state.user) await api.put('/cart', { items: cart });
}

export async function addToCart(productId, quantity = 1) {
  const items = getCart();
  const existing = items.find((item) => item.productId === productId);
  if (existing) existing.quantity = Math.min(20, existing.quantity + quantity);
  else items.push({ productId, quantity });
  await setCart(items);
}

export const clearLocalCart = () => { cart = []; writeLocal(); clearBoot(); };

// Runs once on every page.
export async function loadSession() {
  state.user = (await api.get('/auth/me')).user;
  if (!state.user) return;
  const [{ items }, { ids }] = await Promise.all([api.get('/cart'), api.get('/wishlist')]);
  cart = items;
  writeLocal();
  state.wishlist = new Set(ids);
}

// After login: combine the guest cart with the saved one.
export async function mergeCartAfterLogin() {
  clearBoot(); // the saved copy belongs to the old (logged-out) visitor
  const guest = getCart();
  const { items } = await api.get('/cart');
  const merged = new Map(items.map((i) => [i.productId, i.quantity]));
  guest.forEach((i) => merged.set(i.productId, Math.max(i.quantity, merged.get(i.productId) || 0)));
  await api.put('/cart', { items: [...merged].map(([productId, quantity]) => ({ productId, quantity })) });
}

// Sends visitors who are not logged in to the login page.
export function requireUser() {
  if (state.user) return true;
  location.replace(`/pages/login.html?next=${encodeURIComponent(location.pathname + location.search)}`);
  return false;
}

export async function toggleWish(productId) {
  if (!state.user) { requireUser(); return false; }
  const saved = state.wishlist.has(productId);
  if (saved) await api.delete(`/wishlist/${productId}`);
  else await api.put(`/wishlist/${productId}`);
  saved ? state.wishlist.delete(productId) : state.wishlist.add(productId);
  return !saved;
}
