const { WebSocketServer, WebSocket } = require('ws');

let wss;
const clients = new Map(); // userId -> { socket, company_id }

function init(server) {
  wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    console.log('Client connected');

    ws.on('message', (raw) => {
      const message = JSON.parse(raw);

      if (message.type === 'auth') {
        userLoggedIn(message.userId, message.company_id, ws);
      }
    });

    ws.on('close', () => {
      if (ws.userId) {
        clients.delete(ws.userId);
        broadcast({ type: 'user_offline', userId: ws.userId });
      }
    });
  });
}

function userLoggedIn(userId, companyId, ws) {
  ws.userId = userId;

  clients.set(userId, {
    socket: ws,
    company_id: companyId
  });

  broadcast({ type: 'user_online', userId });
}

function broadcast(data) {
  for (const [userId, clientData] of clients.entries()) {
console.log('Client in map:', String(clientData.company_id));
    let canSend = false;

    switch (data.type) {
      case 'new_event':
        console.log('Checking event for company_id:', String(data.event.company_id) , 'against client company_id:', String(clientData.company_id));
        if (data.event.company_id == clientData.company_id) {
          canSend = true;
        }
        break;

      case 'user_online':
      case 'user_offline':
        canSend = true;
        break;

      default:
        canSend = true;
    }
      console.log(canSend, data);
    if (canSend && clientData.socket.readyState === WebSocket.OPEN) {
      
      clientData.socket.send(JSON.stringify(data));
    }
  }
}

module.exports = {
  init,
  broadcast
};