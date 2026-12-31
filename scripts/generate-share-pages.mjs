// GitHub Pages can't run server-side rewrites, so directly requesting a
// client-side route (e.g. /events) 404s and falls back to /404.html — a
// bare redirect script with no <meta> tags. Real HTTP 404s with no Open
// Graph data are exactly why link-preview crawlers (WhatsApp, iMessage,
// Facebook, etc.) show no icon/thumbnail when someone shares a deep link.
//
// This script runs after `vite build` and writes a real, 200-status
// dist/<route>/index.html for every app route: a copy of the built
// index.html (with its relative asset paths adjusted one level deeper)
// so crawlers get valid <meta> tags immediately, while real visitors still
// get the exact same SPA — React Router takes over from there as normal.
// Routes with route-specific content (see OVERRIDES) get their own tailored
// title/description/image. For /events it is built from whichever event is current.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const distDir = path.join(rootDir, 'dist');
const distIndexPath = path.join(distDir, 'index.html');

const eventsContent = JSON.parse(
  readFileSync(path.join(rootDir, 'src/content/upcoming-events.json'), 'utf8'),
);

// Must match pickFeaturedEvent() in src/pages/Events.tsx and the equivalent
// logic in src/components/UpcomingEvents.tsx: picks whichever event is
// soonest-but-not-over yet (Melbourne local date), else the most recently
// finished one. Without this, the link-preview (and this generated page)
// would keep showing the first event in the file forever, even after a
// newer one is added or the old one has passed.
function pickFeaturedEvent(events) {
  if (events.length === 0) return undefined;
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Australia/Melbourne',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const upcoming = events
    .filter((event) => (event.endDateTime || event.startDateTime).slice(0, 10) >= today)
    .sort((a, b) => a.startDateTime.localeCompare(b.startDateTime));
  if (upcoming.length > 0) return upcoming[0];
  return [...events].sort((a, b) => b.startDateTime.localeCompare(a.startDateTime))[0];
}

const featuredEvent = pickFeaturedEvent(eventsContent.events);

const SITE_URL = 'https://oromorc.org';

const ROUTES = [
  '/enrollment',
  '/funeral-services',
  '/venue-booking',
  '/membership',
  '/community-services',
  '/volunteer',
  '/gallery',
  '/services',
  '/school',
  '/spiritual-services',
  '/events',
  '/donate',
  '/azan',
  '/terms',
  '/students',
  '/students/register',
  '/course',
  '/wudu',
  '/ten-things',
  '/parents',
  '/listen',
  '/family',
];

const OVERRIDES = featuredEvent
  ? {
      '/events': {
        title: `${featuredEvent.title} | Oromo Resource Centre Inc`,
        description: `${featuredEvent.tagline} ${featuredEvent.date}, ${featuredEvent.time} at ${featuredEvent.location}.`,
        image: featuredEvent.posterImage ? `${SITE_URL}${featuredEvent.posterImage}` : undefined,
      },
    }
  : {};

OVERRIDES['/course'] = {
  title: 'The Salah Course | Oromo Resource Centre Inc',
  description: 'Learn your whole salah by heart, from wudu to the final salam. For students of the January Islamic workshop.',
};

OVERRIDES['/wudu'] = {
  title: 'The Wudu Course | Oromo Resource Centre Inc',
  description: 'Learn to make a beautiful wudu, step by step, and say the du‘a after it by heart with our teacher.',
};

OVERRIDES['/ten-things'] = {
  title: 'Keep My Islam Safe | Oromo Resource Centre Inc',
  description: 'The ten things that break Islam, and what keeps us safe from each one. A course for children, with a living poster, games and little stories.',
  image: `${SITE_URL}/posters/ten-things-that-break-islam.jpg`,
};

OVERRIDES['/parents'] = {
  title: 'For Parents: The Salah Course | Oromo Resource Centre Inc',
  description: 'How children learn their whole salah with us, from wudu to the final salam: short lessons, memorising games and practice at home.',
};

OVERRIDES['/listen'] = {
  title: 'Listen and learn: the words of salah | Oromo Resource Centre Inc',
  description: 'Hear every word of the salah, from wudu to the last du‘a, and watch the 9 conditions of salah. For children and families.',
};

// The page of one family. A search engine should not list it.
OVERRIDES['/family'] = {
  title: 'How your child is doing | Oromo Resource Centre Inc',
  description: 'A page for your own family: your child’s stars, lessons and texts by heart, and the teacher’s words. Open it with the link you got.',
  hidden: true,
};

function replaceMetaContent(html, property, newContent) {
  const attr = property.startsWith('og:') || property.startsWith('twitter:') ? 'property|name' : 'name';
  const pattern = new RegExp(
    `(<meta\\s+(?:property|name)="${property}"\\s+content=")[^"]*("\\s*/?>)`,
  );
  return html.replace(pattern, `$1${newContent}$2`);
}

function replaceTitle(html, newTitle) {
  return html.replace(/<title>[^<]*<\/title>/, `<title>${newTitle}</title>`);
}

let indexHtml;
try {
  indexHtml = readFileSync(distIndexPath, 'utf8');
} catch {
  console.error('dist/index.html not found — run `vite build` first.');
  process.exit(1);
}

// One level deeper than dist/index.html, so relative asset paths need an
// extra "../" — covers both `./assets/...` and the bare `favicon.ico` /
// `icons/...` references.
// A route two folders deep (like /students/register) needs "../../", and so on.
const deepen = (levels) => {
  const up = '../'.repeat(levels);
  return indexHtml
    .replace(/((?:src|href)=")\.\//g, `$1${up}`)
    .replace(/(href=")favicon\.ico"/g, `$1${up}favicon.ico"`)
    .replace(/(href=")icons\//g, `$1${up}icons/`);
};

for (const route of ROUTES) {
  let html = deepen(route.split('/').filter(Boolean).length);
  const override = OVERRIDES[route];
  if (override) {
    if (override.title) {
      html = replaceTitle(html, override.title);
      html = replaceMetaContent(html, 'og:title', override.title);
    }
    if (override.description) {
      html = replaceMetaContent(html, 'description', override.description);
      html = replaceMetaContent(html, 'og:description', override.description);
    }
    if (override.hidden) html = html.replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>');
    if (override.image) {
      html = replaceMetaContent(html, 'og:image', override.image);
      html = replaceMetaContent(html, 'twitter:image', override.image);
    }
  }

  const outDir = path.join(distDir, route.replace(/^\//, ''));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'index.html'), html);
}

console.log(`Generated ${ROUTES.length} share-preview pages in dist/`);
