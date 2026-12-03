// Device profiles: each one keeps its own IndexedDB database and its own settings.
// Nothing leaves the device. A PIN is a lock on this screen, not encryption.
const LIST = 'profiles', CUR = 'currentProfile', UNLOCKED = 'unlockedProfile';

export function profiles() {
  try {
    const l = JSON.parse(localStorage.getItem(LIST));
    if (Array.isArray(l) && l.length) return l;
  } catch {}
  return [{ id: 'main', name: 'Player 1' }];
}
export const saveProfiles = list => localStorage.setItem(LIST, JSON.stringify(list));
export function currentProfile() {
  const list = profiles();
  return list.find(p => p.id === localStorage.getItem(CUR)) || list[0];
}
// The first profile keeps the original database name, so existing data stays where it is.
export const dbNameFor = id => id === 'main' ? 'stashbook' : 'stashbook-' + id;
// Settings that belong to one player (chapter, last garage used, backup dates).
export const pk = k => currentProfile().id === 'main' ? k : `${k}@${currentProfile().id}`;

export async function hashPin(pin, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export async function makePin(pin) {
  const salt = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
  return { salt, hash: await hashPin(pin, salt) };
}
export const checkPin = async (p, pin) => !p.pin || (await hashPin(pin, p.pin.salt)) === p.pin.hash;

export const isUnlocked = () => sessionStorage.getItem(UNLOCKED) === currentProfile().id;
export const needsGate = () => profiles().length > 1 || profiles().some(p => p.pin);
// Switching reloads the page so every module starts again on the new profile's database.
export function switchTo(id) {
  localStorage.setItem(CUR, id);
  sessionStorage.setItem(UNLOCKED, id);
  location.reload();
}
export const lock = () => sessionStorage.removeItem(UNLOCKED);
export const markUnlocked = () => sessionStorage.setItem(UNLOCKED, currentProfile().id);
