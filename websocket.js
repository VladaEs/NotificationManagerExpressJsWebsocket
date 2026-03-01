leconst { WebSocketServer, WebSocket } = require('ws');
const mongoose = require('mongoose'); // для ObjectId
const { Types } = require('mongoose');

let wss;
const clients = new Map(); // userId -> { socket, company_id }

function safeObjectId(id) {
  try {
    return new mongoose.Types.ObjectId(id);
  } catch (err) {
    console.error('Invalid ObjectId:', id);
    return null;
  }
}

// 🔹 Инициализация WebSocket на сервере
function init(server) {
  wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    console.log('Client connected');

    ws.on('message', (raw) => {
      let message;
      try {
        message = JSON.parse(raw);
      } catch (err) {
        console.error('Invalid JSON:', raw);
        return;
      }

      // Авторизация клиента
      if (message.type === 'auth') {
        const companyId = safeObjectId(message.company_id);
        if (!companyId) return;

        userLoggedIn(message.userId, companyId, ws);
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

// 🔹 Логин пользователя
function userLoggedIn(userId, companyId, ws) {
  ws.userId = userId;

  clients.set(userId, {
    socket: ws,
    company_id: companyId
  });

  broadcast({ type: 'user_online', userId });
}

function broadcast(data) {
  console.log('Broadcasting:', data);
  for (const [userId, clientData] of clients.entries()) {
    let canSend = false;

    switch (data.type) {
     case 'new_event':
        const eventCompanyId = safeObjectId(data.event.company_id);
        if (eventCompanyId && eventCompanyId.equals(clientData.company_id)) {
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

    if (canSend && clientData.socket.readyState === WebSocket.OPEN) {
      clientData.socket.send(JSON.stringify(data));
    }
  }
}


function safeObjectId(id) {
  if (!id) return null;
  if (typeof id === 'string') return new mongoose.Types.ObjectId(id);
  if (id instanceof mongoose.Types.ObjectId) return id;
  return null;
}

module.exports = {
  init,
  broadcast
};