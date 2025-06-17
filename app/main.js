const net = require("net");


// Uncomment this to pass the first stage
const server = net.createServer((socket) => {
  const okResponse = "HTTP/1.1 200 OK\r\n\r\n"
  const notFoundResponse = "HTTP/1.1 404 Not Found\r\n\r\n"

  socket.on('data', (data) => {
    const request = data.toString().split(" ");

    if (request[1] !== '/') {
      socket.write(notFoundResponse);
      return;
    }

    socket.write(okResponse)
  })

  socket.on('end', () => {
    socket.close();
  })

});

server.listen(4221, "localhost");
