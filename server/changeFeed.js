const clients = new Set();

function connect(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  });
  res.write(': connected\n\n');
  clients.add(res);

  const heartbeat = setInterval(() => res.write(': keep-alive\n\n'), 25000);
  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
}

function publishChange() {
  for (const client of clients) {
    try {
      client.write('event: data-change\ndata: {}\n\n');
    } catch {
      clients.delete(client);
    }
  }
}

module.exports = { connect, publishChange };
