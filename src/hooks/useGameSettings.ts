import { useEffect, useState } from 'react';
import { sound } from '../services/soundEngine';
import { GameSettings } from '../types/game';

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  sfxVolume: 80,
  musicVolume: 50,
  crtScanlines: false,
  screenShake: true,
  fastMode: false,
  showCardChips: true,
};

function readSettings(): GameSettings {
  try {
    const saved = localStorage.getItem('briscolatro_settings');
    // Merged over the defaults: a setting added later must not come back
    // undefined to whoever saved theirs before it existed.
    const parsed: unknown = saved ? JSON.parse(saved) : null;
    return parsed && typeof parsed === 'object'
      ? { ...DEFAULT_GAME_SETTINGS, ...parsed }
      : DEFAULT_GAME_SETTINGS;
  } catch {
    return DEFAULT_GAME_SETTINGS;
  }
}

function applyVolumes(settings: GameSettings) {
  sound.setSfxVolume(settings.soundEnabled ? settings.sfxVolume / 100 : 0);
  sound.setMusicVolume(settings.musicEnabled ? settings.musicVolume / 100 : 0);
}

/** Owns the settings storage boundary and keeps audio gains in sync. */
export function useGameSettings() {
  const [settings, setSettings] = useState<GameSettings>(readSettings);

  // La musica parte da sola, ma il browser la lascia uscire solo dopo il primo
  // gesto: si aspetta quello, chiunque lo faccia e ovunque cada.
  useEffect(() => {
    applyVolumes(settings);
    const begin = () => {
      stopWaiting();
      if (readSettings().musicEnabled) sound.toggleMusic(true);
    };
    const stopWaiting = () => {
      window.removeEventListener('pointerup', begin, true);
      window.removeEventListener('keydown', begin, true);
    };
    window.addEventListener('pointerup', begin, true);
    window.addEventListener('keydown', begin, true);
    return stopWaiting;
    // Solo all'avvio: dopo, i volumi passano da updateSettings.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateSettings = (patch: Partial<GameSettings>) => {
    setSettings((previous) => {
      const updated = { ...previous, ...patch };
      try {
        localStorage.setItem('briscolatro_settings', JSON.stringify(updated));
      } catch {}

      applyVolumes(updated);
      return updated;
    });
  };

  return { settings, updateSettings };
}
