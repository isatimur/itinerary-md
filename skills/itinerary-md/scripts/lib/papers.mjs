// Paper sizes in millimetres, portrait. The booklet uses A5 or A4 pages;
// the one-page summary uses A4 or US Letter.

export const PAPERS = {
  a5: { w: 148, h: 210, label: 'A5' },
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);

/** Paper sizes that suit each printed format. */
export const FORMAT_PAPERS = {
  booklet: ['a5', 'a4'],
  summary: ['a4', 'letter'],
};
export const DEFAULT_PAPER = { booklet: 'a5', summary: 'a4' };
