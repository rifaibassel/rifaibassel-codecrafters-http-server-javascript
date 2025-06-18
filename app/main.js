const net = require("net");

// Uncomment this to pass the first stage
const server = net.createServer((socket) => {
  const okResponse = "HTTP/1.1 200 OK\r\n\r\n"
  const notFoundResponse = "HTTP/1.1 404 Not Found\r\n\r\n"
  const echoRegex = /\/echo\/[A-Za-z]+/i

  socket.on('data', (data) => {
    const request = data.toString().split(" ");
    const strToEcho = request[1].split("/")[2];

    console.table();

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

    if (request[1] !== "/") {
      socket.write(notFoundResponse);
      return;
    }

    socket.write(okResponse)
    return;
  })

  // socket.on('end', () => {
  //   socket.close();
  // })
});

server.listen(4221, "localhost");
