const express = require('express');
const path = require('path');
const app = express();
const db = require('./database/db');
const session = require('express-session');
const mongoose = require('mongoose');
const http = require('http');
app.set('view engine', 'ejs');
app.set('views', 'views');
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({extended: true}));

const server = http.createServer(app);
const websocket = require('./websocket');
websocket.init(server);

const passport = require('./auth/passport');
app.use(session({
  secret: 'super-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false // true если HTTPS
  }
}));
app.use(passport.initialize());
app.use(passport.session());

// routes -=-=-=-=-=-=-=-=-=-=-


var indexRouter = require('./routes/index.js');
var loginRouter = require('./routes/login/index.js');
var dashboardRouter = require('./routes/dashaboard/index.js');
var eventsRouter = require('./routes/events/index.js');
var logoutRouter = require('./routes/logout/index.js');

// routes -=-=-=-=-=-=-=-=-=-=-

 

const EXPRESS_PORT = 3000;
// const WS_PORT = 8080;
// const wss = new WebSocketServer({port: WS_PORT});
// wss.on('listening', ()=>{
//     console.log(`WebSocket server is running on port ${WS_PORT}`);
// })
// wss.on('connection',function (ws){
//     ws.on('error', (err)=>{console.error('error' + err)});

//     ws.on('message', function(data){
//         console.log(ws);
//         let jsonData = JSON.parse(data);
//         if(jsonData.name){
            
//             ws.name = jsonData.name;
//             wss.clients.forEach(function(client){
//                 if(client.readyState === WebSocket.OPEN && ws.name !== client.name){
//                     client.send(JSON.stringify({announcement: `${ws.name} has joined the chat`}));
//                 }
//             })
//         }
//     })
// })
app.use('/', indexRouter);
app.use('/login', loginRouter);
app.use('/dashboard', dashboardRouter);
app.use('/events/new', eventsRouter);
app.use('/logout', logoutRouter);
app.use('/dashboard/post/:id', dashboardRouter);

mongoose.connect('mongodb://127.0.0.1:27017/uni')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

server.listen(EXPRESS_PORT, ()=>{
    console.log(`Server is running on port ${EXPRESS_PORT}`);
})