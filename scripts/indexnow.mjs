const KEY = process.env.INDEXNOW_KEY || "b4e7a1c93f2d8506e1a7b3c9d0f2846a";
const urls = process.argv.slice(2);
if (!urls.length) process.exit(1);
const body = {
  host: "pulseamericanews.com",
  key: KEY,
  keyLocation: `https://pulseamericanews.com/${KEY}.txt`,
  urlList: urls
};
for (const ep of [
  "https://api.indexnow.org/indexnow",
  "https://www.bing.com/indexnow",
  "https://yandex.com/indexnow"
]) {
  const r = await fetch(ep, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body)
  });
  console.log(ep, r.status);
}