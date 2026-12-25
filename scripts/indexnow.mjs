const HOST = 'https://elaafent.com';
const KEY = 'be4d69fb5e42473a9b9c6701d18e0d33';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;

async function submitFromSitemap() {
  const sitemapRes = await fetch(SITEMAP_URL);
  const xml = await sitemapRes.text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

  if (urls.length === 0) {
    console.log('No URLs found in sitemap.');
    return;
  }

  const res = await fetch('https://indexnow.org', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: urls,
    }),
  });

  console.log(`Submitted ${urls.length} URLs. IndexNow status:`, res.status);
}

submitFromSitemap();
