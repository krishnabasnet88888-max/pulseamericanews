import { google } from "googleapis";
const url = process.argv[2];
if (!url) process.exit(1);
const auth = new google.auth.GoogleAuth({
  scopes: ["https://www.googleapis.com/auth/indexing"]
});
const indexing = google.indexing({ version: "v3", auth });
const res = await indexing.urlNotifications.publish({
  requestBody: { url, type: "URL_UPDATED" }
});
console.log(res.data);