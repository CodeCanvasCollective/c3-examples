// Test for episode 3: start server.js, send a few requests, and print what comes back.
// scripts/check.mjs compares this output with expected.txt.

import { startServer } from "../../start-server.mjs";

const { url, stop } = await startServer(new URL("../server.js", import.meta.url));

// The server keeps its tasks in memory, so the order of these requests matters.
const requests = [
  ["GET", "/tasks"],                               // the two tasks we start with
  ["POST", "/tasks", '{"title":"Write tests"}'],   // a good body: 201, and the new task comes back
  ["POST", "/tasks", '{"title":"  Ship it  "}'],   // spaces around the title are trimmed
  ["POST", "/tasks", '{"title":"x","done":true}'], // fields we don't know are ignored
  ["POST", "/tasks", "hello"],                     // not JSON
  ["POST", "/tasks", ""],                          // no body at all
  ["POST", "/tasks", "{}"],                        // JSON, but no title
  ["POST", "/tasks", '{"title":42}'],              // title is not a string
  ["POST", "/tasks", "null"],                      // valid JSON, and not an object
  ["POST", "/tasks", '{"title":""}'],              // empty title
  ["POST", "/tasks", '{"title":"   "}'],           // only spaces
  ["GET", "/tasks"],                               // the three good ones were added, nothing else
  ["DELETE", "/tasks"],                            // no such route yet
];

for (const [method, path, body] of requests) {
  const options = { method };
  if (body !== undefined) {
    options.body = body;
    options.headers = { "Content-Type": "application/json" };
  }
  const res = await fetch(url + path, options);
  const type = res.headers.get("content-type");
  const sent = body === undefined ? "" : ` ${body === "" ? "(empty)" : body}`;
  console.log(`${method} ${path}${sent} -> ${res.status} ${type} ${await res.text()}`);
}

stop();
