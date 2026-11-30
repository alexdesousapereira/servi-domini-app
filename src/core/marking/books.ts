import type { Book, BookId, LectionaryVolume, Section } from '../types';

// Livros e seções (data-model.md Book.id, Section.page).
// O conteúdo vem de src/data/books/*.json; aqui só funções puras sobre ele.

export const LECTIONARY_BOOKS: BookId[] = ['lec-dominical', 'lec-semanal', 'lec-santoral'];

/** data-model §2: Celebration.lectionaryVolume = X ↔ Book.id = 'lec-' + X */
export function lectionaryBookId(volume: LectionaryVolume): BookId {
  return `lec-${volume}` as BookId;
}

export function isLectionary(book: BookId): boolean {
  return LECTIONARY_BOOKS.includes(book);
}

export function findSection(books: Book[], bookId: BookId, sectionId: string): Section | undefined {
  return books.find((b) => b.id === bookId)?.sections.find((s) => s.id === sectionId);
}

export function sectionLabel(books: Book[], bookId: BookId, sectionId: string): string {
  return findSection(books, bookId, sectionId)?.label ?? sectionId;
}

/** Problemas de integridade de um conjunto de livros (usado pelos testes de dados). */
export function validateBooks(books: Book[]): string[] {
  const problems: string[] = [];
  const bookIds = new Set<string>();
  for (const b of books) {
    if (bookIds.has(b.id)) problems.push(`livro duplicado: ${b.id}`);
    bookIds.add(b.id);
    const ids = new Set<string>();
    for (const s of b.sections) {
      if (ids.has(s.id)) problems.push(`${b.id}: seção duplicada ${s.id}`);
      ids.add(s.id);
      if (!Number.isInteger(s.page) || s.page <= 0) problems.push(`${b.id}/${s.id}: página inválida`);
      if (!s.label.trim()) problems.push(`${b.id}/${s.id}: sem rótulo`);
    }
  }
  return problems;
}
