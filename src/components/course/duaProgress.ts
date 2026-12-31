import { DUAS, PLACES, duasOf, type Dua, type PlaceId } from '@/content/salah-duas';
import type { GameProgress } from './useCourseProgress';

// Every du‘a of the salah has a lantern. It is lit when the student has said the du‘a aloud.

export const readKey = (id: string) => `read-${id}`;
export const isRead = (d: Dua, p: GameProgress) => readKey(d.id) in p.games;
export const lanternsOf = (p: GameProgress) => DUAS.map((d) => isRead(d, p));
export const duasRead = (p: GameProgress) => lanternsOf(p).filter(Boolean).length;

export const WHERE_ID = 'where-do-i-say-the-dua';
export const WHERE_OPENS = 5; // so many lanterns

export interface Stop { place: PlaceId; dua: Dua }
/** Every du‘a at every place, in the order of the salah. */
const WAY: Stop[] = PLACES.flatMap(({ id }) => duasOf(id).map((dua) => ({ place: id, dua })));

/** The next lantern to light: the first one that is not lit after this du‘a, or from the start of the salah. */
export function nextDua(p: GameProgress, after?: Stop): Stop | undefined {
  const at = after ? WAY.findIndex((s) => s.place === after.place && s.dua.id === after.dua.id) + 1 : 0;
  return [...WAY.slice(at), ...WAY.slice(0, at)].find((s) => !isRead(s.dua, p) && s.dua.id !== after?.dua.id);
}
