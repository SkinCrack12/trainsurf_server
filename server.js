const express = require('express');
const http = require('http');
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.get('/', (req, res) => res.send('Train Server is running!'));

io.on('connection', (socket) => {
    socket.on('createRoom', (roomCode) => {
        socket.join(roomCode);
        socket.room = roomCode;
        socket.emit('roomCreated', roomCode);
    });

    socket.on('joinRoom', (roomCode) => {
        const clients = io.sockets.adapter.rooms.get(roomCode);
        if (clients && clients.size === 1) {
            socket.join(roomCode);
            socket.room = roomCode;
            socket.emit('roomJoined', roomCode);
            socket.to(roomCode).emit('playerJoined');
        } else {
            socket.emit('errorMsg', 'Комната не найдена');
        }
    });

    socket.on('move', (data) => {
        if (socket.room) socket.to(socket.room).emit('playerMoved', data);
    });

    socket.on('disconnect', () => {
        if (socket.room) socket.to(socket.room).emit('playerLeft');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server on port ' + PORT));
