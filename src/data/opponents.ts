import { BossBlind } from '../types/game';
import { ALL_BOSS_BLINDS } from './bosses';
import { getTableThemeForAnte } from './tableThemes';
import { isBossEncounter } from '../game/gameState';
import { ENDLESS_TIERS, getEndlessTier } from '../game/endless';
import { ENDLESS_BANTER, ENDLESS_INTROS, ENDLESS_TITLES } from './endlessBanter';

export interface OpponentIntro {
  /** Matches a PixelAvatar character. */
  characterId: string;
  /** The AI temperament to play this opponent with. */
  aiProfileId: string;
  name: string;
  title: string;
  quote: string;
  isBoss: boolean;
  boss: BossBlind | null;
  /** Lines this opponent throws at you between tricks. */
  banter: string[];
  gloats: string[];
  grumbles: string[];
}

interface Regular {
  characterId: string;
  /**
   * Who this is for the Endless tables, when that is not the same as whose
   * face it is. Gennaro sits down twice - the habitue of Ante 1 and the rival
   * of Ante 8 - behind one sprite, and keying the tables on the sprite gave the
   * rival the drunk's whole arc. Defaults to characterId.
   */
  voiceId?: string;
  name: string;
  epithet: string;
  /** Which temperament in aiProfiles.ts sits behind the face. */
  aiProfileId: string;
  /**
   * La battuta con cui si siede al Tavolo.
   *
   * Era una coppia, una per il Piccolo Buio e una di rivincita per il Grande:
   * con un solo Tavolo per Ante la seconda non aveva piu' un momento in cui
   * dirla.
   */
  intro: string;
  banter: string[];
  /** Cosa dice quando si prende una bella presa, e quando la perde. */
  gloats: string[];
  grumbles: string[];
}

/** Le reazioni dei Boss: [quando prende, quando perde]. */
const BOSS_REACTIONS: Record<string, [string[], string[]]> = {
  boss_ante_1: [["Questa la metto sul conto.", "Altro caffè?"], ["Giro offerto. Uno solo.", "La macchina fa rumore, mi distrae."]],
  boss_ante_2: [["La piazza ha visto.", "Succede, ragazzo. A te spesso."], ["Ti è andata bene. Capita.", "Non raccontarlo in giro."]],
  boss_ante_3: [["L’avevo vista arrivare. L’ho messa io.", "Taglia pure, non cambia."], ["Hai spostato le carte? Quello è il mio lavoro.", "Ora rimescolo."]],
  boss_ante_4: [["Era nella manica. Per modo di dire.", "Visto niente? Bravo."], ["Chi ti ha insegnato quel trucco?", "Fammi vedere le mani."]],
  boss_ante_5: [["Un taglio netto.", "Senza rancore."], ["Solo un graffio.", "Hai polso, lo ammetto."]],
  boss_ante_6: [["Pedaggio.", "Il bosco ringrazia."], ["Mi hai scorticato.", "Ricresce."]],
  boss_ante_7: [["La trattengo a garanzia.", "Tasso agevolato, per me."], ["Rivaluterò la pratica.", "Questo le costerà caro. Dopo."]],
  boss_ante_8: [["Inchinati, si fa prima.", "Come da protocollo."], ["Impertinente.", "Segnatevi questo nome."]],
};

/**
 * Every venue has its regular, and you play that person twice before the boss
 * of the ante - the owner - sits down. One opponent for all sixteen normal
 * blinds made the ladder feel like the same evening repeated: the locals are
 * what make an Ante somewhere you walked into.
 *
 * Gennaro bookends the run. He is the first man to take your money at the
 * village osteria and the last one between you and the Sovrano, which is why
 * only he gets to show up twice.
 */
const REGULARS: Regular[] = [
  {
    characterId: 'gennaro',
    name: 'Gennaro',
    epithet: "L'Habitué",
    aiProfileId: 'gennaro_habitue',
    intro: "Ancora tu? Siediti, il primo giro lo offro io. Il secondo lo paghi.",
    banter: [
      "Questo mazzo lo conosco meglio di mia moglie.",
      "La Briscola ce l’ho io. O forse no.",
      "Al bancone dicono che sei bravo. Al bancone bevono.",
    ],
    gloats: ["Grazie, gentilissimo.", "E due. O erano tre?", "Offre il perdente!"],
    grumbles: ["Eh, il gomito. M’hai urtato il gomito.", "Questa non valeva.", "Fortuna. Si chiama fortuna."],
  },
  {
    characterId: 'assunta',
    name: 'Nonna Assunta',
    epithet: 'La Bocciofila',
    aiProfileId: 'assunta',
    intro: "Qui i vecchietti giocano da cinquant’anni. Io da sessanta.",
    banter: [
      "Piano con quella carta, che me la ricordo.",
      "Ho cresciuto sei figli. Bluffa pure.",
      "Mangia qualcosa, sei pallido come un Due.",
    ],
    gloats: ["Vieni dalla nonna, bella.", "Te l’avevo detto. Te lo dico sempre.", "Questa la metto via per i nipoti."],
    grumbles: ["Bravo. Tuo nonno era meglio.", "L’ho fatto apposta, per educazione.", "Aspetta che trovo gli occhiali."],
  },
  {
    characterId: 'mimi',
    name: 'Mimì Fiordaliso',
    epithet: 'La Soubrette',
    aiProfileId: 'mimi',
    intro: "Il palco è mio, tesoro. Il tavolo pure.",
    banter: [
      "Sorridi, che dalla galleria ci guardano.",
      "Ho recitato con gente peggiore. Poca.",
      "Prima le carte, poi gli autografi.",
    ],
    gloats: ["Grazie, grazie. Troppo buoni.", "E il pubblico si alza in piedi!", "Questa era la mia scena."],
    grumbles: ["Fischi? A me?", "Colpa delle luci.", "Rifacciamola, non ero in parte."],
  },
  {
    characterId: 'o_muto',
    name: "'O Muto",
    epithet: 'Quello che non parla',
    aiProfileId: 'o_muto',
    intro: "Carte.",
    banter: [
      "...",
      "Mh.",
      "Gioca.",
    ],
    gloats: ["Mh.", "Mia.", "..."],
    grumbles: ["...", "Tsk.", "Mh?"],
  },
  {
    characterId: 'salvatore',
    name: 'Cadetto Salvatore',
    epithet: 'La Lama Giovane',
    aiProfileId: 'salvatore',
    intro: "Ho imparato a giocare fra queste lame. Tu no, si vede.",
    banter: [
      "In guardia!",
      "Il maestro dice che sono impaziente. Allora, giochi?",
      "Una stoccata e via.",
    ],
    gloats: ["Toccato!", "Parata e risposta.", "Troppo lento."],
    grumbles: ["Ero scoperto sul fianco.", "Non dirlo al maestro.", "Rivincita. Subito."],
  },
  {
    characterId: 'rocco',
    name: 'Rocco Spaccalegna',
    epithet: 'Il Boscaiolo',
    aiProfileId: 'rocco',
    intro: "Il tavolo è di quercia: regge tutto, anche le tue sconfitte.",
    banter: [
      "Questa la spacco come un ceppo.",
      "Ho le mani grosse, mica la testa dura.",
      "Un giro e torno nel bosco.",
    ],
    gloats: ["Legna in cascina.", "Cade l’albero!", "Sentito il colpo?"],
    grumbles: ["Nodo duro, questo.", "S’è spuntata l’ascia.", "Bah. Era legno marcio."],
  },
  {
    characterId: 'esposito',
    name: 'Ragionier Esposito',
    epithet: 'Il Contabile',
    aiProfileId: 'esposito',
    intro: "Qui impegnano pure la fede nuziale. Occhio al portafogli.",
    banter: [
      "Segno tutto. Anche quello che perdi.",
      "Le serve la ricevuta?",
      "Gli interessi corrono anche mentre pensa.",
    ],
    gloats: ["A bilancio.", "Entrata straordinaria.", "Firmi qui."],
    grumbles: ["La metto fra le perdite.", "I conti non tornano. Ricontrollo.", "Questo non era a preventivo."],
  },
  {
    characterId: 'gennaro',
    voiceId: 'gennaro_rivale',
    name: 'Gennaro',
    epithet: 'Il Rivale di Sempre',
    aiProfileId: 'gennaro_rivale',
    intro: "Siamo arrivati fin qui insieme. Dal Sovrano però ci va uno solo.",
    banter: [
      "Dall’osteria al Casinò. Mia madre non ci crederebbe.",
      "Ti ho visto imparare. Peccato, ti stavo simpatico.",
      "Se passi tu, salutamelo.",
    ],
    gloats: ["Il primo giro era gratis. Questo no.", "Ti conosco, giochi sempre quella.", "Come ai vecchi tempi."],
    grumbles: ["Sei migliorato. Mi dà fastidio.", "Questa te l’ho insegnata io.", "Il gomito, di nuovo."],
  },
];

/**
 * The table's own lines, plus however much of the Endless has got into them.
 *
 * The strange lines do not replace the character's, they crowd them: one at
 * ASCESO, five by FUORI SCALA, against a handful of the character's own. So the
 * drift is gradual and whoever is sitting there stays recognisable most of the
 * way down. The blind screen's opening line only goes over from ULTRA-ISTINTO
 * up, because that is where a Boss quoting itself stops being the strange part.
 */
function endlessVoice(
  ante: number,
  characterId: string,
  ownQuote: string,
  ownBanter: string[],
  ownTitle: string
): { quote: string; banter: string[]; title: string } {
  const tier = getEndlessTier(ante);
  if (!tier) return { quote: ownQuote, banter: ownBanter, title: ownTitle };

  const tierIndex = ENDLESS_TIERS.findIndex((entry) => entry.id === tier.id);
  const strange = ENDLESS_BANTER[tier.id];
  const bleed = strange.slice(0, Math.min(strange.length, tierIndex + 1));

  return {
    // The opening line is the character's own all the way down, five rungs
    // further along their arc each tier. It used to hand the greeting over to a
    // generic tier line past ULTRA-ISTINTO, which made everyone sound the same
    // exactly where they should have sounded least alike.
    quote: ENDLESS_INTROS[tier.id][characterId] ?? ownQuote,
    banter: [...ownBanter, ...bleed],
    // A character with no entry keeps the name it came with rather than
    // inheriting somebody else's arc.
    title: ENDLESS_TITLES[tier.id][characterId] ?? ownTitle,
  };
}

/** Whose arc an Ante's regular follows in the Endless tables. */
export function getVoiceIdForAnte(ante: number): string {
  const regular = getRegularForAnte(ante);
  return regular.voiceId ?? regular.characterId;
}

export function getRegularForAnte(ante: number): Regular {
  const index = Math.max(0, (Math.max(ante, 1) - 1) % REGULARS.length);
  return REGULARS[index];
}

/**
 * Who is sitting across the table tonight.
 *
 * `encounterBoss` is the Boss the round will actually be played against, when
 * the caller already holds it. Looking one up by Ante cannot answer that past
 * Ante 8: Endless composes its Boss from the run's own seed, no catalogue entry
 * carries an Ante above eight, and the lookup below quietly fell back to the
 * first Boss in the list. That put Gigi's face over Don Vito's name on the
 * blind screen. Pass the real one and there is nothing to fall back from.
 */
export function getOpponentIntro(
  ante: number,
  round: number,
  encounterBoss?: BossBlind | null
): OpponentIntro {
  if (isBossEncounter(round)) {
    const boss =
      encounterBoss ??
      ALL_BOSS_BLINDS.find((candidate) => candidate.ante === ante) ??
      ALL_BOSS_BLINDS[0];
    const voice = endlessVoice(
      ante,
      boss.id,
      boss.bossQuote,
      [boss.bossQuote],
      boss.characterTitle
    );
    return {
      characterId: boss.id,
      name: boss.name,
      title: voice.title,
      quote: voice.quote,
      isBoss: true,
      boss,
      // Bosses already bend the rules of the round; a temperament on top would
      // make it impossible to tell which of the two is beating you.
      aiProfileId: 'neutral',
      banter: voice.banter,
      gloats: BOSS_REACTIONS[boss.id]?.[0] ?? [],
      grumbles: BOSS_REACTIONS[boss.id]?.[1] ?? [],
    };
  }

  const regular = getRegularForAnte(ante);
  const voice = endlessVoice(
    ante,
    regular.voiceId ?? regular.characterId,
    regular.intro,
    regular.banter,
    regular.epithet
  );
  return {
    characterId: regular.characterId,
    aiProfileId: regular.aiProfileId,
    name: regular.name,
    title: `${voice.title} · ${getTableThemeForAnte(ante).name}`,
    quote: voice.quote,
    isBoss: false,
    boss: null,
    banter: voice.banter,
    gloats: regular.gloats,
    grumbles: regular.grumbles,
  };
}
