const jwt = require("jsonwebtoken");
const userModel = require("../model/auth.Model");

const checkUser = async (req, res, next) => {
    try {
        let token = req.cookies.token;
        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
            const user = await userModel.findById(decoded.id);
            if (user && !user.isBlocked) {
                req.user = user;
                res.locals.user = user;
            }
        }
        // Make flash messages available to all templates
        res.locals.success_msg = req.flash('success_msg');
        res.locals.error_msg = req.flash('error_msg');
        next();
    } catch (error) {
        res.clearCookie('token');
        res.locals.success_msg = req.flash('success_msg');
        res.locals.error_msg = req.flash('error_msg');
        next();
    }
};

const authMiddleware = async (req, res, next) => {
    if (!req.user) {
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(401).json({ status: false, message: "Unauthorized" });
        }
        req.flash('error_msg', 'Please log in to access this page');
        return res.redirect('/login');
    }
    next();
};

const adminMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(403).json({ status: false, message: "Access denied: Admins only" });
        }
        req.flash('error_msg', 'Access denied: Administrative privileges required');
        return res.redirect('/dashboard');
    }
};

const userMiddleware = (req, res, next) => {
    if (req.user && (req.user.role === 'user' || req.user.role === 'admin')) {
        next();
    } else {
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(403).json({ status: false, message: "Access denied: Users only" });
        }
        req.flash('error_msg', 'Access denied: This action is only for regular users');
        return res.redirect('/admin/dashboard');
    }
};

module.exports = { checkUser, authMiddleware, adminMiddleware, userMiddleware };