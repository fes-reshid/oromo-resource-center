// Photos of a boy making wudu, one for every step. All other pictures of the course are drawings.
//
// To change a photo: put name.webp (1440 wide) and name-small.webp (640 wide) in public/wudu. A new name is added here.
// To take a photo away: take its name out of this list, and its drawing comes back.
// The second word is the part of the photo that stays in sight when the frame has another shape.
// The prayer mat is “Prayer Mat.jpg” from Wikimedia Commons (CC0).

export const PHOTOS: Record<string, string> = {
  niyyah: '35% 72%',
  bismillah: '55% 50%',
  hands: '42% 30%',
  mouth: '50% 30%',
  nose: '50% 30%',
  face: '18% 50%',
  'right-arm': '50% 60%',
  'left-arm': '50% 60%',
  head: '75% 40%',
  ears: '78% 50%',
  'right-foot': '60% 90%',
  'left-foot': '80% 92%',
  dua: '50% 6%',
  mat: '50% 30%',
};

/** Steps with two photos, because both parts are done with the same water. */
export const PAIRS: Record<string, [string, string][]> = {
  'mouth-nose': [['mouth', '57% 30%'], ['nose', '56% 30%']],
  'head-ears': [['head', '64% 40%'], ['ears', '59% 50%']],
};

export const BIG = '(min-width: 768px) 44rem, 92vw';
export const filesOf = (name: string) => `/wudu/${name}-small.webp 640w, /wudu/${name}.webp 1440w`;

/** Load the big photos of a step before it is on the screen. */
export const fetchPhotos = (ids: string[]) => ids.filter((id) => PHOTOS[id]).forEach((id) => {
  const img = new Image();
  img.sizes = BIG;
  img.srcset = filesOf(id);
});
