import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { QRCodeSVG } from 'qrcode.react';
import { CLASSES, CLASS_SHAPE, PARTS } from '@/content/course-plan';
import { PASSAGES, startOf, type Passage } from '@/content/course-passages';
import { TOPICS, type MatnLine } from '@/content/course-topics';
import { DUAS_ID, LISTEN_PARTS, VIDEO_ID, listenAddress } from '@/content/listen';
import { DUA_PASSAGES } from '@/content/salah-duas';
import type { CourseBook } from '@/components/course/courseBook';
import { canHide, firstLetter, wordsOf } from '@/components/course/memoriseLevels';

// Paper copies for the workshop. Each opens in its own window with a Print button. No student details are used.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const arabic = (html: string, cls = '') => `<span dir="rtl" lang="ar" class="ar ${cls}">${html}</span>`;

/** A code for the phone’s camera, with the address in words for anyone who would rather type it. */
function scanCode(address: string, words: string) {
  const box = document.createElement('div');
  const root = createRoot(box);
  flushSync(() => root.render(createElement(QRCodeSVG, { value: address, level: 'M', size: 100, fgColor: '#052e24' })));
  const svg = box.innerHTML;
  root.unmount();
  return `<div class="scan"><p><b>${esc(words)}</b>${esc(address.replace(/^https:\/\/|#.*$/g, ''))}</p>${svg}</div>`;
}

function openPrint({ title, intro, body, css, landscape, scan, course = 'The Salah Course' }: { title: string; intro: string; body: string; css: string; landscape?: boolean; scan: string; course?: string }) {
  const win = window.open('', '_blank');
  if (!win) {
    window.alert('Please allow pop-ups for this site, then try again.');
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Marcellus&family=Nunito:wght@400;700;800&display=swap">
<style>
  @page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 11mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font: 11pt/1.35 Nunito, Arial, sans-serif; color: #10231d; margin: 0 auto; max-width: ${landscape ? '275mm' : '188mm'}; }
  h1, h2, h3 { font-family: Marcellus, Georgia, serif; font-weight: 400; margin: 0; color: #064e3b; }
  h1 { font-size: 23pt; }
  h2 { font-size: 15pt; margin: 14px 0 6px; break-after: avoid; }
  p { margin: 0; }
  .top { border-bottom: 3px double #d99a2b; padding-bottom: 8px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: end; gap: 16px; }
  .name { white-space: nowrap; font-weight: 700; }
  .name i { display: inline-block; width: 48mm; border-bottom: 1px solid #10231d; }
  .scan { display: flex; align-items: center; gap: 8px; text-align: right; font-size: 9pt; line-height: 1.25; }
  .scan b { display: block; color: #064e3b; font-size: 10.5pt; }
  .scan svg { flex: none; width: 21mm; height: 21mm; }
  .ar { font-family: Amiri, 'Traditional Arabic', serif; }
  .box { display: inline-block; width: 15px; height: 15px; border: 1.6px solid #0f766e; border-radius: 4px; vertical-align: middle; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #064e3b; color: #fff; font-size: 9pt; padding: 5px; text-align: left; }
  td { border: 1px solid #c9b98a; padding: 5px; vertical-align: top; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; }
  footer { margin-top: 10px; font-size: 8.5pt; color: #475569; }
  button { font: 700 11pt Nunito, Arial, sans-serif; margin: 12px 0; padding: 9px 18px; border: 0; border-radius: 99px; background: #047857; color: #fff; cursor: pointer; }
  @media print { button { display: none; } }
  @media screen { body { padding: 18px; } }
  ${css}
</style>
</head>
<body>
  <button onclick="window.print()">Print this</button>
  <div class="top"><div><h1>${esc(title)}</h1><p>${esc(intro)}</p>${landscape ? '' : '<p class="name">Name: <i></i></p>'}</div>${scan}</div>
  ${body}
  <footer>${esc(course)}, Oromo Resource Centre Inc. Your teacher’s explanation in class always comes first.</footer>
</body>
</html>`);
  win.document.close();
  win.focus();
  // Offer to print once the Arabic font is in; the button is there if the browser blocks this.
  const offer = () => { try { win.print(); } catch { /* the button still works */ } };
  window.setTimeout(() => { void (win.document.fonts?.ready ?? Promise.resolve()).then(offer); }, 600);
}

/** The teacher's plan: all the classes on a landscape page, with room to write the date. */
export function printClassPlan() {
  const rows = CLASSES.map((c, i) => {
    const part = PARTS.find((p) => p.number === c.part)!;
    const first = CLASSES.findIndex((x) => x.part === c.part) === i;
    return `${first ? `<tr class="part"><td colspan="7">Part ${part.number}: ${esc(part.title)}. ${esc(part.blurb)}</td></tr>` : ''}
      <tr><td class="n">${i + 1}</td><td><b>${esc(c.title)}</b><br>${esc(c.teach)}</td><td>${esc(c.memorise)}</td><td>${esc(c.together)}</td><td>${esc(c.home)}</td><td></td><td class="n"><span class="box"></span></td></tr>`;
  }).join('');
  openPrint({
    title: 'The Salah Course: class plan',
    intro: `January Workshop 2027, ${CLASSES.length} classes`,
    scan: scanCode(listenAddress(), 'Scan to listen and watch'),
    landscape: true,
    css: `body { line-height: 1.26; } h1 { font-size: 19pt; } .top { padding-bottom: 5px; margin-bottom: 7px; } td { font-size: 8.7pt; padding: 3px 5px; } th { padding: 4px 5px; } footer { margin-top: 5px; } .n { text-align: center; font-weight: 800; } .part td { background: #fdf3d3; font-weight: 800; color: #064e3b; break-after: avoid; } .shape { background: #ecfdf5; border-radius: 8px; padding: 5px 10px; margin-bottom: 7px; font-size: 9pt; }`,
    body: `<p class="shape"><b>Every class:</b> ${CLASS_SHAPE.map((s, i) => `<b>${i + 1}</b> ${esc(s)}`).join(' &nbsp; ')}</p>
      <table><thead><tr><th style="width:4%">Class</th><th style="width:25%">Teach</th><th style="width:20%">Learn by heart</th><th style="width:22%">Do together</th><th style="width:17%">At home</th><th style="width:7%">Date</th><th style="width:5%">Done</th></tr></thead><tbody>${rows}</tbody></table>`,
  });
}

const BOX = '<span class="box"></span>';
const LANTERN = '<svg viewBox="0 0 24 32" width="17" height="22" fill="#fff" stroke="#b45309" stroke-width="1.7" stroke-linejoin="round"><path d="M12 1v5M9 6h6l3 4H6zM6 10h12l2 7-3 9H7L4 17zM8 26h8v4H8z"/><path d="M12 10v16M4 17h16" fill="none"/></svg>';

/** A chart for the wall or the fridge: every text to learn, with boxes to tick. The whole course fits on both sides of one sheet.
 *  The chart of the sunan also has the du‘as of the salah, each with a lantern to colour. */
export function printChart(topicId?: string) {
  const topics = TOPICS.filter((t) => !topicId || t.id === topicId);
  const duas = DUA_PASSAGES.filter((p) => p.topic === topicId);
  const rows = (texts: Passage[], marks: string[]) => texts.map((p) => `<tr><td><div class="what"><b>${esc(p.title)}</b>${arabic(esc(startOf(p)))}</div></td>${marks.map((mark) => `<td class="c">${mark}</td>`).join('')}<td></td></tr>`).join('');
  const table = (wide: number, marks: string[], body: string) => `<table><thead><tr><th style="width:${wide}%">What to learn</th>${marks.map((m) => `<th class="c">${m}</th>`).join('')}<th style="width:18%">I said it to</th></tr></thead><tbody>${body}</tbody></table>`;
  openPrint({
    title: 'My memorising chart',
    intro: 'Tick a box each time. Ask someone to sign when you can say it from your heart.',
    scan: scanCode(listenAddress(duas.length ? DUAS_ID : undefined), 'Scan to listen'),
    css: `td { vertical-align: middle; padding: 2px 6px; } .what { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0 10px; } .ar { font-size: 14.5pt; line-height: 1.8; margin-left: auto; } .c { text-align: center; white-space: nowrap; } h2 { margin-top: 11px; } .place td { background: #fdf3d3; color: #064e3b; font-weight: 800; break-after: avoid; } .place { break-after: avoid; } .duas .ar { font-size: 13pt; line-height: 1.65; } .duas svg { display: block; margin: 0 auto; }`,
    body: topics.map((t) => `<h2>${esc(t.title)}</h2>${table(54, ['Said it 10 times', 'Know the meaning', 'By heart'], rows(PASSAGES.filter((p) => p.topic === t.id), [BOX, BOX, BOX]))}`).join('')
      + (duas.length ? `<h2>The du‘as of the salah</h2><p>Say a du‘a aloud, then colour its lantern. You do not have to know them all.</p><div class="duas">${table(62, ['Said it aloud', 'By heart'], [...new Set(duas.map((d) => d.when))].map((when) => `<tr class="place"><td colspan="4">${esc(when)}</td></tr>${rows(duas.filter((d) => d.when === when), [LANTERN, BOX])}`).join(''))}</div>` : ''),
  });
}

/** A whole ayah, with its golden part marked. */
function golden({ parts = [], golden, ...line }: MatnLine, of: 'ar' | 'en') {
  if (!golden) return esc(line[of]);
  const some = (from: number, to: number) => esc(parts.slice(from, to).map((p) => p[of]).join(' '));
  return `${some(0, golden[0])} <mark>${some(golden[0], golden[1] + 1)}</mark> ${some(golden[1] + 1, parts.length)}`;
}

/** A practice sheet: read it, fill in the hidden words, say it from the first letters, then say it to someone. */
export function printSheet(passage: Passage, book: CourseBook) {
  const { items, list } = passage;
  const small = Boolean(list) || items.length > 7; // two columns, so that a long text fits on both sides of one sheet
  const letter = small ? 17 : items.length > 5 ? 19 : 23;
  const onListen = book.id === 'salah' || LISTEN_PARTS.some((p) => p.id === passage.id);
  const row = (inner: string, i: number) => `<div class="line">${small ? `<b class="num">${i + 1}</b>` : ''}<div>${inner}</div></div>`;
  let n = -1; // counts the words across all the lines
  const long = items.some(({ whole }) => whole.golden); // an ayah is read whole, and its golden part is learned
  const read = items.map(({ whole: line }, i) => row(`${arabic(golden(line, 'ar'), line.parts && wordsOf(line).length > 12 ? 'long' : '')}<div class="en"><p>${line.times ? `<b>${line.times} times:</b> ` : ''}${golden(line, 'en')}</p><p class="tr">${esc(line.tr)}</p></div>`, i));
  const gaps = items.map(({ line }, i) => {
    const words = wordsOf(line);
    // A list loses one word from every line. Other texts lose every third word.
    return row(arabic(words.map((w, k) => {
      n += 1;
      return canHide(w) && (list ? k === i % words.filter(canHide).length : n % 3 === 2) ? '<u></u>' : esc(w);
    }).join(' ')), i);
  });
  const letters = items.map(({ line }, i) => row(arabic(wordsOf(line).map((w) => (canHide(w) ? `${esc(firstLetter(w))}…` : esc(w))).join(' ')), i));
  openPrint({
    title: passage.title,
    intro: passage.when,
    course: book.title,
    scan: onListen ? scanCode(listenAddress(passage.id), passage.id === VIDEO_ID ? 'Scan to watch the video' : 'Scan to listen') : scanCode(`https://oromorc.org/${book.address}`, 'Scan to open the course'),
    css: `.line { display: flex; gap: 10px; align-items: center; border-bottom: 1px solid #eadfb8; padding: 3px 0; break-inside: avoid; } .line > div { flex: 1; text-align: center; }
      .num { flex: none; width: 24px; height: 24px; border-radius: 50%; background: #fbbf24; text-align: center; line-height: 24px; }
      .ar { font-size: ${letter}pt; line-height: ${small ? 1.75 : 1.95}; display: block; } .ar u { display: inline-block; width: ${small ? 20 : 26}mm; border-bottom: 1.6px dotted #0f766e; text-decoration: none; }
      .ar.long { font-size: 18pt; line-height: 1.85; } mark { background: #fdeeb5; color: inherit; border-radius: 4px; padding: 0 3px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
      .tr { font-style: italic; color: #475569; font-size: 10pt; } section { break-inside: avoid; }
      ${small ? '.read .line > div { display: flex; flex-direction: row-reverse; align-items: center; gap: 12px; } .read .ar { flex: 1; text-align: right; } .read .en { flex: 1; text-align: left; } .two { columns: 2; column-gap: 9mm; }' : ''}
      .sign { display: flex; gap: 10px; } .sign div { flex: 1; height: 17mm; border: 1.6px solid #d99a2b; border-radius: 9px; padding: 5px 8px; font-size: 9pt; }`,
    body: `<section class="read"><h2>1. Read it aloud three times${long ? ', and learn the golden part' : ''}</h2>${read.join('')}</section>
      <section><h2>2. Fill in the missing words, or say them</h2><div class="two">${gaps.join('')}</div></section>
      <section><h2>3. Say it from the first letters</h2><div class="two">${letters.join('')}</div></section>
      <section><h2>4. Say it from your heart to three people</h2><div class="sign"><div>Name</div><div>Name</div><div>Name</div></div></section>`,
  });
}
