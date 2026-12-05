import http from "node:http";

const tasks = [
  { id: 1, title: "Learn Node.js" },
  { id: 2, title: "Build an API" },
];

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
  });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  try {
    req.setEncoding("utf8");
    let text = "";
    for await (const chunk of req) {
      text += chunk;
    }
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function validate(body) {
  if (body === undefined) {
    return "Body must be JSON";
  }
  if (typeof body?.title !== "string") {
    return "title must be a string";
  }
  if (body.title.trim() === "") {
    return "title must not be empty";
  }
  return null;
}

async function createTask(req, res) {
  const body = await readJson(req);
  const error = validate(body);
  if (error) {
    return send(res, 400, { error });
  }
  const task = {
    id: tasks.length + 1,
    title: body.title.trim(),
  };
  tasks.push(task);
  send(res, 201, task);
}

function handle(req, res) {
  const path = req.url.split("?")[0];
  const route = `${req.method} ${path}`;

  if (route === "GET /tasks") {
    return send(res, 200, tasks);
  }
  if (route === "POST /tasks") {
    return createTask(req, res);
  }
  send(res, 404, { error: "Not found" });
}

const server = http.createServer(handle);
server.listen(3000, () => {
  console.log("Listening on port 3000");
});
