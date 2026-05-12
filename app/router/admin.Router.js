const express = require('express');
const {
    renderDashboard,
    renderCategories,
    renderCreateCategory,
    createCategory,
    renderEditCategory,
    updateCategory,
    deleteCategory,
    renderUsers,
    deleteUser,
    renderBlogs,
    renderEditBlog,
    updateBlog,
    hardDeleteBlog
} = require('../controller/admin.Controller');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const upload = require('../middleware/upload.middleware');
const router = express.Router();


router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/dashboard', renderDashboard);

// Category  router
router.get('/categories', renderCategories);
router.get('/categories/create', renderCreateCategory);
router.post('/categories', createCategory);
router.get('/categories/edit/:id', renderEditCategory);
router.post('/categories/update/:id', updateCategory);
router.get('/categories/delete/:id', deleteCategory);

// User router
router.get('/users', renderUsers);
router.get('/users/delete/:id', deleteUser);

// Blog router
router.get('/blogs', renderBlogs);
router.get('/blogs/edit/:id', renderEditBlog);
router.post('/blogs/update/:id', upload.single('image'), updateBlog);
router.get('/blogs/delete/:id', hardDeleteBlog);

module.exports = router;
