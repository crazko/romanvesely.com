// Rebuilds the site when there is a new photo on Pixelfed, so /gallery stays up to date.
// No stored state: the live /gallery page is the record of what was last built.
// If the newest Pixelfed post isn't on it yet, trigger a build.

const STATUSES_URL = 'https://pixelfed.social/api/v1/accounts/736093161375856148/statuses?limit=1';
const GALLERY_URL = 'https://romanvesely.com/gallery/';

export default async () => {
  const response = await fetch(STATUSES_URL, {
    headers: { Authorization: `Bearer ${process.env.PIXELFED_TOKEN}` },
  });

  if (!response.ok) {
    throw new Error(`Pixelfed API failed: ${response.status}`);
  }

  const [latest] = await response.json();

  if (!latest?.url) {
    console.log('No statuses found');
    return;
  }

  const gallery = await fetch(GALLERY_URL);

  if (!gallery.ok) {
    throw new Error(`Gallery fetch failed: ${gallery.status}`);
  }

  if ((await gallery.text()).includes(latest.url)) {
    console.log(`Up to date: ${latest.url}`);
    return;
  }

  const hook = await fetch(process.env.PIXELFED_BUILD_HOOK, { method: 'POST' });

  if (!hook.ok) {
    throw new Error(`Build hook failed: ${hook.status}`);
  }

  console.log(`New post ${latest.url}, build triggered`);
};

export const config = {
  schedule: '0 * * * *',
};
