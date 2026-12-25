import React from 'react';
import { motion } from 'motion/react';
import { ALL_BOSS_BLINDS } from '../data/bosses';
import { getOpponentIntro } from '../data/opponents';
import { PixelAvatar } from './PixelAvatar';
import { isBossEncounter } from '../game/gameState';
import { getEndlessTier } from '../game/endless';
import {
  BRISCOLA_TARGET_POINTS,
  getVictoryHudPresentation,
  VICTORY_MODES,
  victoryHeadline,
} from '../game/victoryModes';
import { sound } from '../services/soundEngine';
import { RoundSummaryData } from '../types/runSummaries';
import {
  InkButton,
  ReceiptHead,
  ReceiptLine,
  ReceiptPerf,
  ReceiptSheet,
  ReceiptTotal,
  RubberStamp,
} from './diegetic/Receipt';

interface RoundSummaryModalProps {
  isOpen: boolean;
  data: RoundSummaryData | null;
  onContinue: () => void;
}

const it = (n: number) => n.toLocaleString('it-IT');

/**
 * La fine di una manche e' un conto.
 *
 * Era una pila di schede scure dentro un'altra scheda scura, con tre barre di
 * avanzamento a dire quello che i numeri dicevano gia'. Un elenco di voci con
 * una cifra a destra e un totale in fondo e' pero' un oggetto che esiste gia'
 * nel locale, e che tutti sanno leggere senza istruzioni: lo scontrino.
 * L'esito non e' un badge, e' il timbro che ci sbattono sopra.
 */
export const RoundSummaryModal: React.FC<RoundSummaryModalProps> = ({
  isOpen,
  data,
  onContinue,
}) => {
  if (!isOpen || !data) return null;

  const isBoss = isBossEncounter(data.round);
  const tier = getEndlessTier(data.ante);
  const scoreExceeded = data.victory.chipsPassed;
  const modeInfo = VICTORY_MODES[data.victory.mode];
  const hud = getVictoryHudPresentation(data.victory.mode);
  const headline = victoryHeadline(data.victory, data.playerTrickPoints);
  const jokerBonus = data.jokerBonus ?? 0;
  const cashOutBonus = data.cashOutBonus ?? 0;
  const totalCash =
    data.cashEarned + data.interestEarned + data.briscolaBonus + jokerBonus + cashOutBonus;

  const subject = [
    `Ante ${data.ante}`,
    tier ? tier.name : null,
    isBoss ? `Boss · ${data.bossName || 'Il Campione'}` : 'Il Tavolo',
  ]
    .filter(Boolean)
    .join(' · ');

  const boss = ALL_BOSS_BLINDS.find((entry) => data.bossName?.startsWith(entry.name)) ?? null;
  const opponent = getOpponentIntro(data.ante, data.round, boss);

  return (
    <div className="mobile-dialog fixed inset-0 z-50 bg-[rgba(9,6,3,0.86)] flex items-center justify-center p-3 sm:p-4 overflow-y-auto overflow-x-hidden select-none">
      <motion.div
        initial={{ y: 18 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 24, stiffness: 320 }}
        className="w-full max-w-md mx-auto max-h-[94dvh] overflow-y-auto"
      >
        <ReceiptSheet tilt={-0.6}>
          <ReceiptHead place="Osteria Briscolatro" subject={subject} />

          {/* Il timbro arriva dopo il conto, e arriva storto. In riga e non
              sovrapposto: un timbro sopra una cifra e' un timbro che nasconde
              il numero che il giocatore e' venuto a leggere. */}
          <div className="receipt-face">
            <PixelAvatar characterId={opponent.characterId} emotion={data.won ? (isBoss ? 'shocked' : 'angry') : 'happy'} size={108} />
            <RubberStamp
              text={data.won ? 'Saldato' : 'Insoluto'}
              tone={data.won ? 'green' : 'red'}
              tilt={data.won ? -4 : 3}
            />
          </div>

          <ReceiptPerf className="my-3" />

          <div className="space-y-1.5">
            {hud.showChipsObjective && (
              <div className="mb-3">
                <ReceiptTotal
                  label="Chips fatti"
                  note={`su ${it(data.targetScore)} richiesti`}
                  value={it(data.achievedScore)}
                  tone={scoreExceeded ? 'green' : 'red'}
                />
              </div>
            )}

            <ReceiptLine
              label="Punti briscola tuoi"
              note={`${data.playerTricksWon} prese`}
              value={`${data.playerTrickPoints}`}
            />
            <ReceiptLine
              label="Punti briscola loro"
              note={`${data.opponentTricksWon} prese`}
              value={`${data.opponentTrickPoints}`}
              tone="dim"
            />
          </div>

          <ReceiptPerf className="my-3.5" />

          {/* Le due condizioni, sempre tutte e due: il confronto fra le due
              anime del gioco e' il motivo per cui esistono le modalita'. */}
          <div className="font-pixel ink-dim text-[12px] uppercase tracking-[0.14em] mb-1.5">
            Come si chiudeva
          </div>
          <div className="space-y-1.5">
            <ReceiptLine
              label="Soglia chips"
              note={modeInfo.needsChips ? 'richiesta' : 'non richiesta'}
              value={`${it(data.achievedScore)} / ${it(data.targetScore)}`}
              tone={modeInfo.needsChips ? (scoreExceeded ? 'ink' : 'red') : 'dim'}
            />
            <ReceiptLine
              label="Soglia briscola"
              note={modeInfo.needsBriscola ? 'richiesta' : 'non richiesta'}
              value={`${data.playerTrickPoints} / ${BRISCOLA_TARGET_POINTS}`}
              tone={
                modeInfo.needsBriscola ? (data.victory.briscolaPassed ? 'ink' : 'red') : 'dim'
              }
            />
          </div>

          {data.won && (
            <>
              <ReceiptPerf className="my-3.5" />
              <div className="space-y-1.5">
                <ReceiptLine label="Ricompensa ante" value={`+$${data.cashEarned}`} />
                {data.interestEarned > 0 && (
                  <ReceiptLine label="Interessi" value={`+$${data.interestEarned}`} />
                )}
                {data.briscolaBonus > 0 && (
                  <ReceiptLine
                    label="Maggioranza briscola"
                    note="oltre 60"
                    value={`+$${data.briscolaBonus}`}
                  />
                )}
                {jokerBonus > 0 && <ReceiptLine label="Mance dei Jolly" value={`+$${jokerBonus}`} />}
                {cashOutBonus > 0 && (
                  <ReceiptLine
                    label="Alzato in anticipo"
                    note={`dopo ${data.totalTricks} prese`}
                    value={`+$${cashOutBonus}`}
                  />
                )}
                <div className="pt-2.5 mt-1.5 border-t-2 border-double border-[rgba(58,44,24,0.55)]">
                  <ReceiptTotal label="Da incassare" value={`+$${totalCash}`} tone="green" />
                </div>
              </div>
            </>
          )}

          <p className="font-condensed ink text-[19px] sm:text-[22px] leading-snug text-center mt-4">
            {headline}
          </p>

          <div className="mt-4">
            <InkButton
              tone={data.won ? 'ink' : 'red'}
              onClick={() => {
                sound.playCardFlick();
                onContinue();
              }}
            >
              {data.won ? 'Passa alla bottega' : 'Vedi il conto finale'}
            </InkButton>
          </div>
        </ReceiptSheet>
      </motion.div>
    </div>
  );
};
