import type { Book, Celebration } from '../types';
import { volumeName } from '../marking/daily';
import { formatDateLong } from './calendar';

// Folheto do dia: o que o acólito consulta antes de marcar os livros.

export interface Folheto {
  dateLabel: string;
  title: string;
  color: string;
  season: string;
  rankLabel: string;
  cycle: string;
  precept: boolean;
  hasMass: boolean;
  missal: { label: string; value: string }[];
  lecionario: { label: string; value: string }[];
  tip: string;
  simplification: boolean;
}

const RANK: Record<string, string> = {
  solenidade: 'Solenidade',
  domingo: 'Domingo',
  festa: 'Festa',
  memoria: 'Memória',
  'memoria-facultativa': 'Memória facultativa',
  feria: 'Dia de semana (féria)',
};

const TIPS: Record<string, string> = {
  advento: 'Advento: tempo de espera alegre. Cor roxa (rosa no 3º domingo). Não se canta o Glória nos domingos do Advento.',
  natal: 'Tempo do Natal: cor branca. Canta-se o Glória. Os prefácios do Natal se alternam.',
  quaresma: 'Quaresma: cor roxa, sem Glória e sem Aleluia. O altar fica mais sóbrio, sem flores.',
  triduo: 'Tríduo Pascal: os dias mais importantes do ano. Siga as orientações do cerimoniário com atenção.',
  pascoa: 'Tempo Pascal: cor branca. O Círio Pascal fica aceso perto do ambão. Aleluia!',
  comum: 'Tempo Comum: cor verde. Domingos usam o Lecionário Dominical; dias de semana, o Semanal (ano I ou II).',
};

export function buildFolheto(c: Celebration, missal: Book): Folheto {
  const label = (id: string) => missal.sections.find((s) => s.id === id)?.label ?? id;
  const prefs = (c.prefaces ?? []).map(label);
  const prefText = prefs.length > 2 ? `${prefs[0]} a ${prefs[prefs.length - 1].replace(/^Prefácio /, '')}` : prefs.join(' ou ');
  return {
    dateLabel: formatDateLong(c.date),
    title: c.name,
    color: c.color,
    season: c.seasonLabel ?? '',
    rankLabel: RANK[c.rank] ?? c.rank,
    cycle: `Ano ${c.sundayCycle} (domingos) · Ano ${c.weekdayCycle} (semana)`,
    precept: c.isPrecept,
    hasMass: c.hasMass,
    missal: [
      { label: 'Próprio', value: c.proprio?.label ?? '—' },
      { label: 'Prefácio', value: prefText || '—' },
      { label: 'Oração Eucarística', value: 'II ou III (ou I)' },
    ],
    lecionario: [
      { label: 'Livro', value: volumeName(c.lectionaryVolume) },
      { label: 'Leituras', value: c.lectionary?.label ?? '—' },
    ],
    tip: TIPS[c.season] ?? '',
    simplification: c.simplification,
  };
}
