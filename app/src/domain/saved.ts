// A saved churrasco is a snapshot: `itens` is what the user buys, and a formula change shipped by
// OTA never moves it. `input` is provenance, read only by the meta line and by `recalcular`.
// Names, units and sections are joined back from the catalog on read.
//
// "Recalcular zera, nunca acumula": `recalcular` replaces every line with a fresh calcularLista,
// and no action adds to a quantity.
import { calcularLista, linha } from './calculate';
import { isItemId, type ItemId } from './catalog';
import type { ChurrascoInput, ListaItem, ListaOk } from './types';
import { parseChurrascoInput } from './wizard';

declare const savedIdBrand: unique symbol;
export type SavedId = string & { readonly [savedIdBrand]: true };

export function isSavedId(v: unknown): v is SavedId {
  return typeof v === 'string' && /^[a-z0-9]{4,40}$/.test(v);
}

export function newSavedId(): SavedId {
  const rand = Math.random().toString(36).slice(2, 8).padEnd(6, '0');
  return `${Date.now().toString(36)}${rand}` as SavedId;
}

export type SavedItem = {
  readonly id: ItemId;
  readonly quantidade: number;
  /** What the formula said at save or at the last recalcular, so an edited line can go back. */
  readonly calculado: number;
  readonly comprado: boolean;
};

export type SavedChurrasco = {
  readonly id: SavedId;
  readonly nome: string;
  readonly criadoEm: number;
  readonly input: ChurrascoInput;
  readonly itens: readonly SavedItem[];
};

/** Newest first. */
export type SavedState = { readonly churrascos: readonly SavedChurrasco[] };

export const EMPTY_SAVED: SavedState = { churrascos: [] };

/**
 * Every action is idempotent, so a double tap or a replay converges. An action that changes
 * nothing returns the same state reference, and the store then skips the write.
 */
export type SavedAction =
  | { type: 'create'; id: SavedId; nome: string; at: number; input: ChurrascoInput; lista: ListaOk }
  | { type: 'rename'; id: SavedId; nome: string }
  | { type: 'setQuantidade'; id: SavedId; item: ItemId; quantidade: number }
  | { type: 'setComprado'; id: SavedId; item: ItemId; comprado: boolean }
  | { type: 'desmarcarTudo'; id: SavedId }
  | { type: 'recalcular'; id: SavedId }
  | { type: 'remove'; id: SavedId };

export function reduceSaved(state: SavedState, action: SavedAction): SavedState {
  switch (action.type) {
    case 'create': {
      if (findSaved(state, action.id)) return state;
      const nome = action.nome.trim() || nomePadrao(action.at);
      const c: SavedChurrasco = { id: action.id, nome, criadoEm: action.at, input: action.input, itens: fromLista(action.lista) };
      return { churrascos: [c, ...state.churrascos] };
    }
    case 'rename': {
      const nome = action.nome.trim();
      return nome ? updateOne(state, action.id, (c) => (c.nome === nome ? c : { ...c, nome })) : state;
    }
    case 'setQuantidade':
      return updateItem(state, action.id, action.item, (i) =>
        i.quantidade === action.quantidade ? i : { ...i, quantidade: action.quantidade },
      );
    case 'setComprado':
      return updateItem(state, action.id, action.item, (i) =>
        i.comprado === action.comprado ? i : { ...i, comprado: action.comprado },
      );
    case 'desmarcarTudo':
      return updateOne(state, action.id, (c) =>
        c.itens.some((i) => i.comprado) ? { ...c, itens: c.itens.map((i) => ({ ...i, comprado: false })) } : c,
      );
    case 'recalcular':
      return updateOne(state, action.id, (c) => {
        const lista = calcularLista(c.input);
        return lista.ok ? { ...c, itens: fromLista(lista) } : c;
      });
    case 'remove':
      return findSaved(state, action.id) ? { churrascos: state.churrascos.filter((c) => c.id !== action.id) } : state;
  }
}

function fromLista(lista: ListaOk): SavedItem[] {
  return lista.itens.map((i) => ({ id: i.id, quantidade: i.quantidade, calculado: i.quantidade, comprado: false }));
}

function updateOne(state: SavedState, id: SavedId, fn: (c: SavedChurrasco) => SavedChurrasco): SavedState {
  const at = state.churrascos.findIndex((c) => c.id === id);
  if (at < 0) return state;
  const next = fn(state.churrascos[at]);
  if (next === state.churrascos[at]) return state;
  return { churrascos: state.churrascos.map((c, i) => (i === at ? next : c)) };
}

function updateItem(state: SavedState, id: SavedId, item: ItemId, fn: (i: SavedItem) => SavedItem): SavedState {
  return updateOne(state, id, (c) => {
    const at = c.itens.findIndex((i) => i.id === item);
    if (at < 0) return c;
    const next = fn(c.itens[at]);
    return next === c.itens[at] ? c : { ...c, itens: c.itens.map((i, k) => (k === at ? next : i)) };
  });
}

export function findSaved(state: SavedState, id: SavedId): SavedChurrasco | undefined {
  return state.churrascos.find((c) => c.id === id);
}

export type SavedLine = ListaItem & { readonly comprado: boolean; readonly editado: boolean; readonly calculado: number };

export function savedLines(c: SavedChurrasco): SavedLine[] {
  return c.itens.map((i) => ({
    ...linha(i.id, i.quantidade),
    comprado: i.comprado,
    editado: i.quantidade !== i.calculado,
    calculado: i.calculado,
  }));
}

export function carneKg(c: SavedChurrasco): number {
  const g = savedLines(c)
    .filter((l) => l.secao === 'carne')
    .reduce((sum, l) => sum + Math.round(l.quantidade * 1000), 0);
  return g / 1000;
}

export function progresso(c: SavedChurrasco): { comprados: number; total: number } {
  return { comprados: c.itens.filter((i) => i.comprado).length, total: c.itens.length };
}

const DIAS = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'] as const;
const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'] as const;

/** "Churrasco de sáb., 6 dez." */
export function nomePadrao(at: number): string {
  const d = new Date(at);
  return `Churrasco de ${DIAS[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()]}`;
}

// File shape v1: { v: 1, churrascos: [{ id, nome, criadoEm, input, itens: [{ id, q, c, b }] }] }.
// Parsing is tolerant per entry and per line: a bad entry is dropped, not the whole file.

export const SAVED_FILE_VERSION = 1;

/** `unreadable`: the file exists but is not a v1 document, so storage must keep it aside, never overwrite it. */
export type SavedParse = { kind: 'ok'; state: SavedState } | { kind: 'missing' } | { kind: 'unreadable' };

export function parseSavedFile(raw: string | null): SavedParse {
  if (raw === null) return { kind: 'missing' };
  let doc: unknown;
  try {
    doc = JSON.parse(raw);
  } catch {
    return { kind: 'unreadable' };
  }
  if (!isRecord(doc) || doc.v !== SAVED_FILE_VERSION || !Array.isArray(doc.churrascos)) return { kind: 'unreadable' };
  const churrascos: SavedChurrasco[] = [];
  for (const entry of doc.churrascos) {
    const c = parseEntry(entry);
    if (c && !churrascos.some((x) => x.id === c.id)) churrascos.push(c);
  }
  return { kind: 'ok', state: { churrascos } };
}

function parseEntry(raw: unknown): SavedChurrasco | undefined {
  if (!isRecord(raw) || !isSavedId(raw.id) || typeof raw.nome !== 'string' || !raw.nome.trim()) return undefined;
  if (typeof raw.criadoEm !== 'number' || !Number.isFinite(raw.criadoEm)) return undefined;
  const input = parseChurrascoInput(raw.input);
  if (!input || !Array.isArray(raw.itens)) return undefined;
  const itens: SavedItem[] = [];
  for (const line of raw.itens) {
    if (!isRecord(line) || !isItemId(line.id) || itens.some((i) => i.id === line.id)) continue;
    if (!isQty(line.q) || !isQty(line.c) || typeof line.b !== 'boolean') continue;
    itens.push({ id: line.id, quantidade: line.q, calculado: line.c, comprado: line.b });
  }
  if (itens.length === 0) return undefined;
  return { id: raw.id, nome: raw.nome, criadoEm: raw.criadoEm, input, itens };
}

export function serializeSavedFile(state: SavedState): string {
  return JSON.stringify({
    v: SAVED_FILE_VERSION,
    churrascos: state.churrascos.map((c) => ({
      id: c.id,
      nome: c.nome,
      criadoEm: c.criadoEm,
      input: c.input,
      itens: c.itens.map((i) => ({ id: i.id, q: i.quantidade, c: i.calculado, b: i.comprado })),
    })),
  });
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isQty(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}
