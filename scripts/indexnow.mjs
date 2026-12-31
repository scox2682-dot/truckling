// Tells Bing and the other IndexNow search engines which pages to read again. Run it after publishing a new or changed page.
// The key is not a secret: it's published at /025e2a9f2557518f4a08d4ca7129e53c.txt to show the request comes from the site.
const host = "trucklinghq.com", key = "025e2a9f2557518f4a08d4ca7129e53c";
const xml = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(`Sent ${urlList.length} pages: ${res.status} ${res.statusText}`);
