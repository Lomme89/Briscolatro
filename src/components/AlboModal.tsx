import { useState } from 'react';
import { ALL_JOKERS, RARITY_LABEL } from '../data/jokers';
import { ACHIEVEMENTS, Albo, isEarned } from '../game/albo';
import { CardFaceArt, getJokerArtUrl, PrintedFace } from './CardFaceArt';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';
import { ReceiptLine } from './diegetic/Receipt';
import { InspectableItem, ItemInspectorModal } from './ItemInspectorModal';

interface AlboModalProps {
  isOpen: boolean;
  albo: Albo;
  highScore: number;
  unlockedDeckCount: number;
  totalDeckCount: number;
  onClose: () => void;
}

type Tab = 'traguardi' | 'jolly' | 'numeri';
const it = (n: number) => n.toLocaleString('it-IT');

export function AlboModal({ isOpen, albo, highScore, unlockedDeckCount, totalDeckCount, onClose }: AlboModalProps) {
  const [tab, setTab] = useState<Tab>('traguardi');
  const [inspected, setInspected] = useState<InspectableItem | null>(null);
  const earned = ACHIEVEMENTS.filter((entry) => isEarned(entry, albo)).length;

  return (
    <>
      <PaperDialog
        open={isOpen}
        onClose={onClose}
        size="lg"
        title="L'albo del bar"
        subtitle={`${earned} traguardi su ${ACHIEVEMENTS.length} · ${albo.seenJokers.length} Jolly su ${ALL_JOKERS.length}`}
        toolbar={
          <>
            <PaperButton pressed={tab === 'traguardi'} onClick={() => setTab('traguardi')}>Traguardi</PaperButton>
            <PaperButton pressed={tab === 'jolly'} onClick={() => setTab('jolly')}>Jolly</PaperButton>
            <PaperButton pressed={tab === 'numeri'} onClick={() => setTab('numeri')}>I tuoi numeri</PaperButton>
          </>
        }
      >
        {tab === 'traguardi' && (
          <ul className="paper-rows">
            {ACHIEVEMENTS.map((entry) => {
              const done = isEarned(entry, albo);
              const value = Math.min(entry.value(albo), entry.goal);
              return (
                <li key={entry.id} className="py-2.5 flex items-center justify-between gap-4">
                  <span className="min-w-0">
                    <span className={`font-pixel text-[20px] block leading-tight ${done ? '' : 'ink-dim'}`}>{entry.name}</span>
                    <span className="ink-dim text-[17px]">{entry.text}</span>
                  </span>
                  <span className={`shrink-0 tabular-nums ${done ? 'ink-green' : 'ink-dim'}`}>
                    {done ? 'Fatto' : `${it(value)}/${it(entry.goal)}`}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        {tab === 'jolly' && (
          <ul className="grid grid-cols-4 sm:grid-cols-7 gap-3">
            {ALL_JOKERS.map((joker) => {
              const seen = albo.seenJokers.includes(joker.id);
              const art = getJokerArtUrl(joker.id);
              return (
                <li key={joker.id}>
                  <button
                    type="button"
                    disabled={!seen}
                    onClick={() => setInspected({ kind: 'joker', item: joker })}
                    className="w-full cursor-pointer disabled:cursor-default"
                    aria-label={seen ? joker.name : `Jolly ${RARITY_LABEL[joker.rarity]} non ancora giocato`}
                  >
                    <span
                      className="block w-full aspect-[8/11] rounded-[3px] overflow-hidden border-2 border-[rgba(58,44,24,0.45)] bg-[#cbbd9b]"
                      style={seen ? undefined : { borderStyle: 'dashed' }}
                    >
                      {seen && (art ? <CardFaceArt src={art} alt="" /> : <PrintedFace icon={joker.icon} color={joker.accentColor} />)}
                    </span>
                    <span className={`block text-center text-[16px] leading-tight mt-1 ${seen ? '' : 'ink-dim'}`}>
                      {seen ? joker.name : RARITY_LABEL[joker.rarity]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {tab === 'numeri' && (
          <div className="space-y-2">
            <ReceiptLine label="Partite iniziate" value={it(albo.runs)} />
            <ReceiptLine label="Tornei vinti" value={it(albo.wins)} />
            <ReceiptLine label="Boss battuti" value={it(albo.bosses)} />
            <ReceiptLine label="Ante più alto" value={albo.bestAnte > 0 ? it(albo.bestAnte) : 'nessuno'} />
            <ReceiptLine label="Punteggio record" value={it(highScore)} />
            <ReceiptLine label="Presa migliore" value={`${it(albo.bestTrick)} chips`} />
            <ReceiptLine label="Prese vinte" value={it(albo.tricksWon)} />
            <ReceiptLine label="Volte che ti sei alzato" value={it(albo.cashOuts)} />
            <ReceiptLine label="Carte Sola giocate" value={it(albo.solaUsed)} />
            <ReceiptLine label="Più soldi in tasca" value={`$${it(albo.mostMoney)}`} />
            <ReceiptLine label="Mazzi sbloccati" value={`${unlockedDeckCount} su ${totalDeckCount}`} />
          </div>
        )}
      </PaperDialog>
      <ItemInspectorModal entry={inspected} onClose={() => setInspected(null)} />
    </>
  );
}
