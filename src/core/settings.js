// Player settings persisted as JSON. Unknown keys and wrongly typed values are ignored.

const SETTINGS_KEY = 'catCatch.settings';

export const DEFAULT_SETTINGS = Object.freeze({
  music: true,
  effects: true,
  vibration: true,
  seenHint: false,
});

export function loadSettings(storage) {
  let saved = {};
  try {
    saved = JSON.parse(storage?.getItem(SETTINGS_KEY) ?? '{}') ?? {};
  } catch {
    saved = {};
  }
  const settings = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (typeof saved[key] === 'boolean') settings[key] = saved[key];
  }
  return settings;
}

export function saveSettings(storage, settings) {
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Blocked storage: settings still apply for this session.
  }
}
