const net = require("net");
const fs = require("fs");
const path = require("path")

// Uncomment this to pass the first stage
const server = net.createServer((socket) => {
  const okResponse = "HTTP/1.1 200 OK\r\n\r\n"
  const notFoundResponse = "HTTP/1.1 404 Not Found\r\n\r\n"

  socket.on("data", (data) => {
    const request = parseRequest(data);
    const endpoint = request.requestPath.split("/")[1];


    if (request.requestPath[0] !== "/") {
      return socket.write(notFoundResponse)
    }

    if (request.requestMethod === "GET") {
      if (endpoint === "") {
        return socket.write(okResponse)
      } else if (endpoint === "echo") {
        const stringToEcho = request.requestPath.split("/")[2];
        let echoResponse = `HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: ${stringToEcho.length}\r\n\r\n${stringToEcho}`
        if (request.headers['Accept-Encoding'] === `gzip`) {
          echoResponse = `HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Encoding: ${request.headers['Accept-Encoding']}\r\nContent-Length: ${stringToEcho.length}\r\n\r\n${stringToEcho}`

        }
        return socket.write(echoResponse);
      } else if (endpoint === "user-agent") {
        const userAgent = request.headers['User-Agent'];
        const userAgentResponse = `HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: ${userAgent.length}\r\n\r\n${userAgent}`
        return socket.write(userAgentResponse);

      } else if (endpoint === 'files') {
        const fileName = request.requestPath.split("/")[2];
        try {
          const fileBuffer = fs.readFileSync(`/tmp/data/codecrafters.io/http-server-tester/${fileName}`)
          const fileContents = fileBuffer.toString();
          const filesResponse = `HTTP/1.1 200 OK\r\nContent-Type: application/octet-stream\r\nContent-Length: ${fileBuffer.byteLength}\r\n\r\n${fileContents}`

          return socket.write(filesResponse);
        } catch (err) {
          console.error(err);
          return socket.write(notFoundResponse);
        }
      } else {
        return socket.write(notFoundResponse);
      }
    }

    if (request.requestMethod === "POST") {
      if (endpoint === 'files') {
        const successResponse = `HTTP/1.1 201 Created\r\n\r\n`
        const fileName = request.requestPath.split("/")[2];
        try {
          fs.writeFileSync(`/tmp/data/codecrafters.io/http-server-tester/${fileName}`, request.body)
          return socket.write(successResponse)
        } catch (err) {
          return socket.write(notFoundResponse)
        }
      }
    }
  })

})

function parseRequest(buffer) {
  const [requestLine, ...headerLines] = buffer.toString().split("\r\n");
  const body = buffer.toString().split("\r\n")[buffer.toString().split("\r\n").length - 1]
  const [requestMethod, rawPath, version] = requestLine.split(" ")
  const headers = Object.fromEntries(
    headerLines.filter(l => l).map(l => l.split(/: (.+)/))
  )

  const requestPath = path.format(path.parse(rawPath))

  return { requestMethod, requestPath, version, headers, body };
}

server.listen(4221, "localhost");
