import { getCelebration } from '../core/liturgy/calendar';
import { buildFolheto, type Folheto } from '../core/liturgy/folheto';
import { dayBooks, requiredRibbons } from '../core/marking/daily';
import type { Book, Celebration, RibbonRequirement } from '../core/types';
import { lectionaryBooks, missalBook, santoral } from './content';
import { session } from './session';

// Liga a data do jogo (relógio) ao calendário do core. Sem regras próprias.

export interface Today {
  date: string;
  celebration: Celebration;
  folheto: Folheto;
  books: Book[];
  requirements: RibbonRequirement[];
}

let cache: Today | null = null;

export function today(): Today {
  const date = session.clock.today();
  if (cache?.date === date) return cache;
  const celebration = getCelebration(date, santoral);
  const books = dayBooks(date, santoral, missalBook, lectionaryBooks);
  cache = {
    date,
    celebration,
    folheto: buildFolheto(celebration, books[0]),
    books,
    requirements: requiredRibbons(celebration, books[0]),
  };
  return cache;
}

export const LITURGICAL_COLORS: Record<string, number> = {
  verde: 0x2f8a3c,
  roxo: 0x6a1b9a,
  branco: 0xf5f5f5,
  vermelho: 0xc62828,
  rosa: 0xf48fb1,
  preto: 0x222222,
};
