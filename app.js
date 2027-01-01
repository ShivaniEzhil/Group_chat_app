require('dotenv').config();

const http = require('http');
const express = require('express');
const app = express();
const server = http.createServer(app);
const cors = require('cors');
const db = require('./utils/db-connection');
const { initWebSocket } = require('./websocket');
require('./models');

const userRouter = require('./router/userRouter');
const messageRouter = require('./router/messageRouter');

app.use(cors());
app.use(express.json());

app.use('/', userRouter);
app.use('/', messageRouter);

initWebSocket(server);

db.sync({ alter: true })
    .then(()=>{
        server.listen(process.env.PORT, ()=>{
            console.log("The Server is running on port 3000");
        })
    })
    .catch((error)=>{
        console.log(error);
    })