const fs = require("fs");
const key = fs.readFileSync(
  "./byte-forum-firebase-adminsdk-fbsvc-3adedce38b.json",
  "utf8"
);
const base64 = Buffer.from(key).toString("base64");
console.log(base64);
