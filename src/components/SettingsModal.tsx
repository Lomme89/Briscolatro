import React, { useEffect, useState } from 'react';
import { GameSettings } from '../types/game';
import { sound } from '../services/soundEngine';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  /** Wipes records, unlocked decks and the album. */
  onResetProgress: () => void;
  /** Shows the first-game tips again. */
  onReplayTips: () => void;
  isInstalled: boolean;
  canInstall: boolean;
  onInstall: () => void;
}

const Row: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <div className="flex items-center justify-between gap-4 py-2.5">
    <div className="min-w-0">
      <div className="font-pixel text-[19px] leading-tight">{label}</div>
      {hint && <div className="ink-dim text-[16px] leading-snug">{hint}</div>}
    </div>
    <div className="shrink-0">{children}</div>
  </div>
);

const Toggle: React.FC<{ label: string; on: boolean; onClick: () => void }> = ({ label, on, onClick }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onClick} className="paper-switch">
    <span aria-hidden />
  </button>
);

const Volume: React.FC<{
  label: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
  onCommit?: () => void;
}> = ({ label, value, disabled, onChange, onCommit }) => (
  <input
    type="range"
    min={0}
    max={100}
    step={5}
    value={value}
    disabled={disabled}
    aria-label={label}
    onChange={(event) => onChange(Number(event.target.value))}
    onPointerUp={onCommit}
    onKeyUp={onCommit}
    className="w-28 sm:w-44 h-11 accent-[#9e3a2e] cursor-pointer disabled:opacity-40"
  />
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetProgress,
  onReplayTips,
  isInstalled,
  canInstall,
  onInstall,
}) => {
  // Wiping the album is not something you should manage on one tap.
  const [confirmReset, setConfirmReset] = useState(false);
  const [tipsReset, setTipsReset] = useState(false);
  useEffect(() => {
    if (!isOpen) {
      setConfirmReset(false);
      setTipsReset(false);
    }
  }, [isOpen]);

  return (
    <PaperDialog open={isOpen} onClose={onClose} title="Impostazioni">
      <div className="paper-rows">
        <Row label="Effetti sonori">
          <Toggle
            label="Effetti sonori"
            on={settings.soundEnabled}
            onClick={() => {
              const next = !settings.soundEnabled;
              onUpdateSettings({ soundEnabled: next });
              sound.setMuted(!next);
              if (next) sound.playCardSelect();
            }}
          />
        </Row>
        <Row label="Volume effetti">
          <Volume
            label="Volume effetti"
            value={settings.sfxVolume}
            disabled={!settings.soundEnabled}
            onChange={(value) => onUpdateSettings({ sfxVolume: value })}
            onCommit={() => settings.soundEnabled && sound.playCardSelect()}
          />
        </Row>
        <Row label="Musica">
          <Toggle
            label="Musica"
            on={settings.musicEnabled}
            onClick={() => {
              const next = !settings.musicEnabled;
              onUpdateSettings({ musicEnabled: next });
              sound.toggleMusic(next);
            }}
          />
        </Row>
        <Row label="Volume musica">
          <Volume
            label="Volume musica"
            value={settings.musicVolume}
            disabled={!settings.musicEnabled}
            onChange={(value) => onUpdateSettings({ musicVolume: value })}
          />
        </Row>
        <Row label="Partita rapida" hint="Dimezza le pause tra una presa e l’altra">
          <Toggle label="Partita rapida" on={settings.fastMode} onClick={() => onUpdateSettings({ fastMode: !settings.fastMode })} />
        </Row>
        <Row label="Valori sulle carte" hint="Numero e punti stampati sulla figura">
          <Toggle
            label="Valori sulle carte"
            on={settings.showCardChips !== false}
            onClick={() => onUpdateSettings({ showCardChips: settings.showCardChips === false })}
          />
        </Row>
        <Row label="Scossa del tavolo" hint="Il tavolo trema sulle prese forti">
          <Toggle label="Scossa del tavolo" on={settings.screenShake} onClick={() => onUpdateSettings({ screenShake: !settings.screenShake })} />
        </Row>
        <Row label="Vecchio monitor" hint="Le righe di uno schermo da sala giochi">
          <Toggle label="Vecchio monitor" on={settings.crtScanlines} onClick={() => onUpdateSettings({ crtScanlines: !settings.crtScanlines })} />
        </Row>
        <Row label="Consigli al tavolo" hint={tipsReset ? 'Li rivedrai alla prossima manche' : 'Quelli della prima partita'}>
          <PaperButton
            disabled={tipsReset}
            onClick={() => {
              onReplayTips();
              setTipsReset(true);
            }}
          >
            Rivedi
          </PaperButton>
        </Row>
        {!isInstalled && (
          <Row
            label="Installa il gioco"
            hint={canInstall ? 'A schermo intero, anche senza rete' : 'Dal menu del browser: «Aggiungi a schermata Home»'}
          >
            {canInstall && <PaperButton onClick={onInstall}>Installa</PaperButton>}
          </Row>
        )}
        {confirmReset ? (
          <div className="py-3">
            <p className="ink-red">Record, mazzi sbloccati e albo tornano a zero. Non si torna indietro.</p>
            <div className="flex gap-2 mt-3">
              <PaperButton className="flex-1" onClick={() => setConfirmReset(false)}>Annulla</PaperButton>
              <PaperButton
                className="flex-1"
                variant="danger"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                Azzera tutto
              </PaperButton>
            </div>
          </div>
        ) : (
          <Row label="Azzera i progressi" hint="Record, mazzi sbloccati e albo">
            <PaperButton variant="danger" onClick={() => setConfirmReset(true)}>Azzera</PaperButton>
          </Row>
        )}
      </div>
    </PaperDialog>
  );
};
