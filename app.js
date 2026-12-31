require('dotenv').config();

const express = require('express');
const app = express();
const cors = require('cors');
const db = require('./utils/db-connection');
require('./models/user');

const userRouter = require('./router/userRouter');

app.use(cors());
app.use(express.json());

app.use('/', userRouter);

db.sync({ alter: true })
    .then(()=>{
        app.listen(process.env.PORT, ()=>{
            console.log("The Server is running on port 3000");
        })
    })
    .catch((error)=>{
        console.log(error);
    })