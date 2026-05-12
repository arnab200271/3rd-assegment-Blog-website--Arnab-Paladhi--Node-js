const express = require('express');
const { 
    renderRegister, 
    renderLogin, 
    renderDashboard, 
    renderUsers, 
    renderCategoryManagement,
    renderBlogs, 
    renderCreateBlog, 
    renderEditBlog, 
    renderSingleBlog 
} = require('../controller/View.Controller');
const { authMiddleware, adminMiddleware, userMiddleware } = require('../middleware/auth');
const router = express.Router();

router.get('/', renderBlogs);
router.get('/register', renderRegister);
router.get('/login', renderLogin);

router.get('/dashboard', authMiddleware, userMiddleware, renderDashboard);

router.get('/blogs', renderBlogs);
router.get('/blogs/create', authMiddleware, userMiddleware, renderCreateBlog);
router.get('/blogs/edit/:id', authMiddleware, userMiddleware, renderEditBlog);
router.get('/blogs/:id', renderSingleBlog);

module.exports = router;
