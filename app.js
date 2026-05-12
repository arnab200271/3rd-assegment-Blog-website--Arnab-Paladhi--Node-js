require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const Databaseconnection = require('./app/config/db.conect')
const app = express()

Databaseconnection()

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const session = require('express-session');
const flash = require('connect-flash');
const { checkUser } = require('./app/middleware/auth');

app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(session({
    secret: process.env.JWT_SECRET_KEY || 'blog_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));
app.use(flash());

app.use(checkUser);
app.use(express.static(path.join(__dirname, 'public')));

// API Router
const Router = require('./app/router/Index')
app.use('/api', Router)

// View Routes
const viewRouter = require('./app/router/View.Router')
const adminRouter = require('./app/router/admin.Router')
app.use('/', viewRouter)
app.use('/admin', adminRouter)

const PORT = process.env.PORT || 2244
app.listen(PORT, () => {
    console.log(`Server Running On http://localhost:${PORT}`)
})