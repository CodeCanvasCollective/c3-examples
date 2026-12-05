# Episode 3 · JSON body and validation

In [episode 2](../02-routes-and-methods/) the API could only list tasks.
Now `POST /tasks` adds one: the server reads the JSON a client sends, checks it, and stores the task.

`node:http` gives you no `req.body`. The body arrives in chunks, so in [server.js](server.js):

1. `readJson` collects the chunks, joins them into one text, and turns it into an object with `JSON.parse`.
2. `validate` checks the object: `title` must be a string, and not empty.
3. `createTask` replies 201 with the new task, or 400 with a clear error.
4. `handle` gets one more route: `POST /tasks`.

## Run it

```bash
node server.js
```

In a second terminal (macOS, Linux, or Git Bash on Windows):

```bash
curl -i localhost:3000/tasks \
    -H "Content-Type: application/json" \
    -d '{"title":"Write tests"}'
```

```
HTTP/1.1 201 Created
Content-Type: application/json
…
{"id":3,"title":"Write tests"}
```

Now send bad data:

```bash
curl -i localhost:3000/tasks -d 'hello'
curl -i localhost:3000/tasks -d '{}'
curl -i localhost:3000/tasks -d '{"title":""}'
```

```
HTTP/1.1 400 Bad Request   {"error":"Body must be JSON"}
HTTP/1.1 400 Bad Request   {"error":"title must be a string"}
HTTP/1.1 400 Bad Request   {"error":"title must not be empty"}
```

`curl localhost:3000/tasks` then lists three tasks: the two from episode 2 and the new one.

### On Windows without Git Bash

cmd and PowerShell read the quotes differently, so the command above replies `Body must be JSON` there.

**cmd:** double quotes outside, and a backslash before each double quote inside.

```bat
curl -i localhost:3000/tasks -H "Content-Type: application/json" -d "{\"title\":\"Write tests\"}"
```

**Windows PowerShell:** `curl` there is another command (an alias for `Invoke-WebRequest`), so use this:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/tasks -ContentType "application/json" -Body '{"title":"Write tests"}'
```

## What to notice

- **`JSON.parse` throws when the text isn't JSON.** Without the `try`/`catch` in `readJson`, one bad
  request stops the whole server: the body `hello` ends the process with
  `SyntaxError: Unexpected token 'h', "hello" is not valid JSON`.
- **`body?.title`, not `body.title`.** `null` is valid JSON, so a client can send it. Without the `?.`,
  a `null` body ends the process with `TypeError: Cannot read properties of null (reading 'title')`.
- `req.setEncoding("utf8")` turns the chunks into text. It also keeps a character such as `é` in one
  piece when its bytes arrive in two chunks.
- `readJson` returns `undefined` for a body that isn't JSON. `JSON.parse` never returns `undefined`,
  so it can't be mistaken for a real body.
- 201 Created means a new task now exists. 400 Bad Request means the client sent something wrong.
- Spaces around the title are trimmed, and fields the server doesn't know are ignored.

## Left out on purpose

- **No limit on the size of the body.** A real API sets one and answers 413 Content Too Large.
- The server doesn't look at the request's `Content-Type`. A stricter one answers 415 Unsupported Media Type.
- Some APIs answer 422 Unprocessable Content when the JSON is fine and the values are wrong. Here both cases get 400.
- `id: tasks.length + 1` works while tasks can't be deleted. The tasks live in memory, so a restart loses the new ones.
- Node.js has a built-in helper that does what `readJson` does: `json()` from `node:stream/consumers`.
  The loop is written out here to show how a body arrives.
