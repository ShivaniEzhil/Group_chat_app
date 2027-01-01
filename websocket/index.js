const { WebSocketServer, WebSocket } = require('ws');
const jwt = require('jsonwebtoken');

let wss = null;

function initWebSocket(server) {
    wss = new WebSocketServer({ server });

    wss.on('connection', (ws, req) => {
        try {
            const url = new URL(req.url, `http://${req.headers.host}`);
            const token = url.searchParams.get('token');

            if (!token) {
                ws.close(1008, 'Token is required');
                return;
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            ws.userId = decoded.id;

            console.log(`WebSocket connected: user ${ws.userId}`);

            ws.on('close', () => {
                console.log(`WebSocket disconnected: user ${ws.userId}`);
            });

            ws.on('error', (error) => {
                console.log('WebSocket client error:', error.message);
            });
        } catch (error) {
            ws.close(1008, 'Invalid or expired token');
        }
    });

    return wss;
}

function broadcastMessage(payload) {
    if (!wss) return;

    const json = JSON.stringify(payload);

    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(json);
        }
    });
}

module.exports = {
    initWebSocket,
    broadcastMessage
};
