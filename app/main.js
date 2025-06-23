const net = require("net");
const fs = require("fs");

// Uncomment this to pass the first stage
const server = net.createServer((socket) => {
  const okResponse = "HTTP/1.1 200 OK\r\n\r\n"
  const notFoundResponse = "HTTP/1.1 404 Not Found\r\n\r\n"
  const echoRegex = /\/echo\/[A-Za-z]+/i

  socket.on('data', (data) => {
    const request = data.toString().split(" ");
    const strToEcho = request[1].split("/")[2];
    const filesString = request[1].split("/");
    const endpoint = request[1].split("/")
    console.log(endpoint)
    if (endpoint[1] !== 'user-agent' && endpoint[1] !== 'echo' && endpoint[1] !== 'files' && endpoint[1] !== '') {
      socket.write(notFoundResponse);
      console.log(request[1])
      return;
    }
    if (request[1].match(echoRegex)) {
      const echoResponse = `HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: ${strToEcho.length}\r\n\r\n${strToEcho}`
      socket.write(echoResponse);
      return;
    }

    if (request[1] === "/user-agent") {
      const userAgent = data.toString().split("\r\n")[2].split(": ")[1];
      const userAgentResponse = `HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: ${userAgent.length}\r\n\r\n${userAgent}`
      socket.write(userAgentResponse);
    }

    if (filesString[1] === "files") {
      const filePath = `/tmp/data/codecrafters.io/http-server-tester/${filesString[2]}`
      try {
        const file = fs.readFileSync(filePath)
        const fileContent = file.toString()
        const fileResponse = `HTTP/1.1 200 OK\r\nContent-Type: application/octet-stream\r\nContent-Length: ${file.byteLength}\r\n\r\n${fileContent}`
        socket.write(fileResponse);
      } catch (err) {
        socket.write(notFoundResponse);
        return;
      }
    }
    socket.write(okResponse)
  }
  )
});

server.listen(4221, "localhost");
