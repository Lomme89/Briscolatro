import React, { useState } from 'react';
import { Suit } from '../types/game';
import { CARD_POWER_VALUES as V } from '../data/cardPowers';
import { getSuitDisplayName } from '../game/briscola';
import { CASH_OUT_MAX_BONUS } from '../game/cashOut';
import { getTrickLevelBonus, TRICK_TYPES } from '../game/trickTypes';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';
import { ReceiptLine } from './diegetic/Receipt';
import { PixelSuitIcon } from './PixelSuitIcon';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TABS = [
  { id: 'briscola', label: 'La Briscola' },
  { id: 'punti', label: 'Fare punti' },
  { id: 'serata', label: 'La serata' },
] as const;
const SUITS: Suit[] = ['denari', 'coppe', 'spade', 'bastoni'];

/** The rules, short enough to be read standing at the bar. */
export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('briscola');
  return (
    <PaperDialog
      open={isOpen}
      onClose={onClose}
      size="lg"
      title="Come si gioca"
      toolbar={TABS.map((entry) => (
        <PaperButton key={entry.id} pressed={tab === entry.id} onClick={() => setTab(entry.id)}>
          {entry.label}
        </PaperButton>
      ))}
    >
      {tab === 'briscola' && (
        <div className="space-y-4">
          <p>
            Quaranta carte, tre in mano, venti prese. A ogni presa si cala una carta a testa: chi vince la prende e apre
            la successiva.
          </p>
          <div>
            <h3>Chi vince la presa</h3>
            <ul className="list-disc pl-5 mt-1.5 space-y-1">
              <li>La carta scoperta sotto il mazzo decide il seme di <b>Briscola</b>: batte tutti gli altri.</li>
              <li>Tra due Briscole, o due carte dello stesso seme, vince la più alta.</li>
              <li>Con semi diversi e senza Briscola, vince chi ha calato per primo.</li>
              <li>Non c’è obbligo di rispondere al seme.</li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {SUITS.map((suit) => (
              <span key={suit} className="flex items-center gap-1.5">
                <PixelSuitIcon suit={suit} size={18} /> {getSuitDisplayName(suit)}
              </span>
            ))}
          </div>
          <div>
            <h3>Dalla più alta alla più bassa</h3>
            <div className="mt-2 space-y-1">
              <ReceiptLine label="Asso" note="carico" value="11 punti" />
              <ReceiptLine label="Tre" note="carico" value="10 punti" />
              <ReceiptLine label="Re" note="figura" value="4 punti" />
              <ReceiptLine label="Cavallo" note="figura" value="3 punti" />
              <ReceiptLine label="Fante" note="figura" value="2 punti" />
              <ReceiptLine label="7, 6, 5, 4, 2" note="lisce" value="0 punti" tone="dim" />
            </div>
          </div>
        </div>
      )}

      {tab === 'punti' && (
        <div className="space-y-4">
          <p>
            Ogni presa vinta vale <b className="ink-red">Chips × Mult</b>. Sommale fino all’obiettivo della manche prima
            che finiscano le venti prese.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><b>Chips:</b> 20, più 3 per ogni punto della carta che giochi.</li>
            <li><b>Mult:</b> parte da 1. +1 per ogni carico nella presa, +1 se c’è una figura, +1 se vinci di Briscola.</li>
            <li>Jolly e carte potenziate aggiungono il resto, nell’ordine in cui li vedi contare.</li>
          </ul>
          <div>
            <h3>I cinque tipi di presa</h3>
            <p className="ink-dim">In bottega il Nonno ti insegna a farle rendere di più.</p>
            <div className="paper-rows mt-1.5">
              {TRICK_TYPES.map((type) => {
                const bonus = getTrickLevelBonus(type.id, 2);
                return (
                  <div key={type.id} className="py-1.5 flex justify-between gap-3">
                    <span>{type.name}<span className="ink-dim block text-[16px]">{type.rule}</span></span>
                    <span className="ink-dim text-right shrink-0">+{bonus.chips} Chips<br />+{bonus.mult} Mult a livello</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <h3>Le carte potenziate</h3>
            <div className="mt-2 space-y-1">
              <ReceiptLine label="Foil" value={`+${V.foilPlayedChips} Chips`} />
              <ReceiptLine label="Olografica" value={`+${V.holoPlayedMult} Mult`} />
              <ReceiptLine label="Policroma" value={`Mult x${V.polychromePlayedXMult}`} />
              <ReceiptLine label="Bonus" value={`+${V.bonusChips} Chips`} />
              <ReceiptLine label="Pietra" note="perde il seme" value={`+${V.stoneChips} Chips`} />
              <ReceiptLine label="Acciaio" note="finché resta in mano" value={`Mult x${V.steelXMult}`} />
            </div>
          </div>
        </div>
      )}

      {tab === 'serata' && (
        <div className="space-y-4">
          <p>
            Il torneo ha otto Ante. In ognuno giochi un Tavolo e poi un Boss, con la bottega in mezzo. Se una manche non
            la chiudi, la serata finisce lì.
          </p>
          <div>
            <h3>I Boss barano</h3>
            <p className="mt-1">Ogni Boss impone una regola della casa. È scritta sul biglietto accanto al suo nome.</p>
          </div>
          <div>
            <h3>Alzarsi dal tavolo</h3>
            <p className="mt-1">
              Appena la manche è vinta puoi alzarti e prendere fino a ${CASH_OUT_MAX_BONUS} per le prese che lasci. Se
              resti, puoi superare i 60 punti Briscola (altri $4) e far crescere i Jolly che si potenziano giocando.
            </p>
          </div>
          <div>
            <h3>In bottega</h3>
            <ul className="list-disc pl-5 mt-1.5 space-y-1">
              <li><b>Jolly:</b> lavorano da soli, a ogni presa. Sono la tua squadra.</li>
              <li><b>Lezioni del Nonno:</b> alzano di livello un tipo di presa per tutta la serata.</li>
              <li><b>Carte Sola:</b> si giocano una volta, quando tocca a te.</li>
              <li><b>Bustine:</b> potenziano le tue carte. Il mazzo resta sempre di quaranta.</li>
              <li><b>Tagliandi:</b> vantaggi permanenti.</li>
            </ul>
            <p className="mt-2">Ogni $5 che ti tieni in tasca rendono $1 a fine manche, fino a $5.</p>
          </div>
          <p className="ink-dim">Da tastiera: 1, 2, 3 per scegliere la carta, Invio per calarla, Spazio per saltare il conteggio.</p>
        </div>
      )}
    </PaperDialog>
  );
};
