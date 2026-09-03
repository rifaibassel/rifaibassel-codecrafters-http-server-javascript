# http-server

An HTTP/1.1 server written from scratch in Node.js on raw TCP sockets, built
through the CodeCrafters "Build Your Own HTTP Server" challenge.

No Express, no `node:http` — the server listens with `net.createServer()` and
parses the request line, headers, and body by hand.

## Endpoints

| Method | Path              | Behaviour                                      |
| ------ | ----------------- | ---------------------------------------------- |
| GET    | `/`               | 200 OK, empty body                             |
| GET    | `/echo/{text}`    | Returns `{text}` as `text/plain`               |
| GET    | `/user-agent`     | Returns the request's `User-Agent` header      |
| GET    | `/files/{name}`   | Serves a file as `application/octet-stream`    |
| POST   | `/files/{name}`   | Writes the request body to disk, 201 Created   |

Anything else returns 404.

## Running

```sh
./your_program.sh
```

Listens on `localhost:4221`.

```sh
curl -v http://localhost:4221/echo/hello
curl -v http://localhost:4221/user-agent
curl -v --data "file contents" http://localhost:4221/files/example.txt
```

## Implementation notes

**Request parsing** splits the raw buffer on `\r\n`. The first line yields the
method, path, and version; the remaining lines are split on the first `:` and
collected into a headers object with `Object.fromEntries`. Splitting on the
*first* colon matters — header values legitimately contain colons, so the regex
`/: (.+)/` captures everything after the separator rather than fragmenting the
value.

**Routing** keys off the first path segment, so `/echo/hello` and
`/files/data.txt` dispatch on `echo` and `files` respectively, with the second
segment carried through as the argument.

**Responses** are constructed as raw strings with explicit status lines,
`Content-Type`, and `Content-Length` headers, then written directly to the
socket.

## Known issues

- `Content-Encoding: gzip` is sent without actually compressing the body.
- Header lookup is case-sensitive; HTTP header names are not.
- The body is taken as the final `\r\n`-delimited segment rather than
  everything after the first blank line, so bodies containing `\r\n` are
  truncated. `Content-Length` is ignored.
- Each `data` event is assumed to contain exactly one complete request. A
  request split across TCP segments, or two pipelined requests arriving
  together, will not parse correctly.
- Files are read into a string before being written to the socket, which
  corrupts non-UTF-8 content.
- The file directory is hardcoded rather than read from a `--directory` flag.
- `fs.readFileSync` / `writeFileSync` block the event loop.
- `/echo/` with no argument throws and takes down the process.

## Not implemented

Persistent connection handling (`Connection: close` is ignored), chunked
transfer encoding, and HTTP methods beyond GET and POST.
