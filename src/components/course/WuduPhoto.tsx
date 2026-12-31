import { WuduPicture } from './WuduArt';
import { BIG, filesOf, PAIRS, PHOTOS } from './wuduPhotos';

interface Look {
  /** How wide the photo is shown, so that a small picture does not load a big file. */
  sizes?: string;
  /** The first thing on the page: do not wait until it is scrolled to. */
  now?: boolean;
}

// The words beside a picture say what it shows, so it needs no words of its own.
const Photo = ({ name, at, sizes = BIG, now }: Look & { name: string; at: string }) => (
  <img src={`/wudu/${name}.webp`} srcSet={filesOf(name)} sizes={sizes} alt="" loading={now ? 'eager' : 'lazy'} decoding="async" draggable={false} style={{ objectPosition: at }} className="block h-full w-full min-w-0 flex-1 object-cover" />
);

/** The picture of a step: its photo, its two photos side by side, or a drawing. */
export const WuduPhoto = ({ id, ...look }: Look & { id: string }) => {
  if (PAIRS[id]) return <span className="flex h-full w-full gap-[3px] bg-amber-300">{PAIRS[id].map(([name, at]) => <Photo key={name} name={name} at={at} {...look} />)}</span>;
  return PHOTOS[id] ? <Photo name={id} at={PHOTOS[id]} {...look} /> : <WuduPicture id={id} />;
};
