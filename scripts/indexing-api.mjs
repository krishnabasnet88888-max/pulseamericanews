import { google } from "googleapis";
import fs from "node:fs";

const KEY_FILE = process.env.GOOGLE_SA_FILE || "sa.json";
const HOST = "pulseamericanews.com";

if (!fs.existsSync(KEY_FILE)) {
  console.error(`service account file not found: ${KEY_FILE}`);
  process.exit(1);
}

const auth = new google.auth.GoogleAuth({
  keyFile: KEY_FILE,
  scopes: ["https://www.googleapis.com/auth/indexing"]
});
const indexing = google.indexing({ version: "v3", auth });

const urls = process.argv.slice(2).filter(u => u.startsWith(`https://${HOST}/`));
if (!urls.length) {
  console.error("usage: node indexing-api.mjs <url> [url...]");
  process.exit(1);
}

let ok = 0;
for (const url of urls) {
  try {
    const res = await indexing.urlNotifications.publish({
      requestBody: { url, type: "URL_UPDATED" }
    });
    console.log("OK", url, res.data.urlNotificationMetadata.latestUpdate.notifyTime);
    ok++;
  } catch (e) {
    console.error("FAIL", url, e.code || e.message);
  }
}
console.log(`${ok}/${urls.length} submitted`);
process.exit(ok === urls.length ? 0 : 2);