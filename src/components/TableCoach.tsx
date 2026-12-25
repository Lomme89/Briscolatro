import { useState } from 'react';
import { PaperButton } from './diegetic/PaperDialog';

const COACH_KEY = 'briscolatro_consigli';
const ALL_TIPS = ['apri', 'rispondi', 'punti', 'alzati'] as const;
type TipId = (typeof ALL_TIPS)[number];

function readSeen(): TipId[] {
  try {
    const raw = JSON.parse(localStorage.getItem(COACH_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((id): id is TipId => ALL_TIPS.includes(id)) : [];
  } catch {
    return [];
  }
}

export function resetTableCoach(): void {
  try {
    localStorage.removeItem(COACH_KEY);
  } catch {}
}

interface TableCoachProps {
  ready: boolean;
  opponentLed: boolean;
  tricksPlayed: number;
  briscolaName: string;
  targetScore: number;
  needsChips: boolean;
  cashOutBonus: number | null;
}

/**
 * Quattro consigli, ognuno la prima volta che serve.
 *
 * The rules taught at the moment they matter, over the opponent's corner so
 * the cards stay visible. Each is said once ever; "Salta" silences the rest.
 */
export function TableCoach(props: TableCoachProps) {
  const { ready, opponentLed, tricksPlayed, briscolaName, targetScore, needsChips, cashOutBonus } = props;
  const [seen, setSeen] = useState<TipId[]>(readSeen);

  const tips: Record<TipId, { when: boolean; text: string }> = {
    alzati: {
      when: cashOutBonus !== null,
      text: 'Manche vinta! Puoi alzarti e incassare subito, oppure restare: oltre i 60 punti Briscola ci sono altri $4.',
    },
    rispondi: {
      when: opponentLed,
      text: 'Hanno calato loro. Tocca una tua carta: ti dico se la prendi e quanto vale, prima di giocarla.',
    },
    apri: {
      when: tricksPlayed === 0 && !opponentLed,
      text: `Stasera comanda ${briscolaName}: batte ogni altro seme. Se nessuno gioca Briscola, vince il seme calato per primo. Scegli una carta e premi Gioca.`,
    },
    punti: {
      when: tricksPlayed >= 2 && needsChips,
      text: `Ogni presa vinta vale Chips per Mult. Assi e Tre alzano il Mult: tienili per le prese che puoi vincere. Ti servono ${targetScore.toLocaleString('it-IT')} chips in 20 prese.`,
    },
  };
  const order: TipId[] = ['alzati', 'apri', 'rispondi', 'punti'];
  const active = ready ? order.find((id) => tips[id].when && !seen.includes(id)) : undefined;
  if (!active) return null;

  const remember = (ids: readonly TipId[]) => {
    const next = [...new Set([...seen, ...ids])];
    setSeen(next);
    try {
      localStorage.setItem(COACH_KEY, JSON.stringify(next));
    } catch {}
  };

  return (
    <aside className="table-coach bar-paper" aria-label="Consiglio" aria-live="polite">
      <p>{tips[active].text}</p>
      <div className="flex gap-2 mt-2 justify-end">
        <PaperButton onClick={() => remember(ALL_TIPS)}>Salta i consigli</PaperButton>
        <PaperButton variant="primary" onClick={() => remember([active])}>Capito</PaperButton>
      </div>
    </aside>
  );
}
