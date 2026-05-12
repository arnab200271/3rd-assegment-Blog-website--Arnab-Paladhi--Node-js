const blogModel = require("../model/blog.Model");
const authModel = require("../model/auth.Model");
const categoryModel = require("../model/category.Model");
const fs = require('fs');
const path = require('path');

const renderDashboard = async (req, res) => {
    try {
        const [userCount, blogCount, categoryCount] = await Promise.all([
            authModel.countDocuments({ role: 'user' }),
            blogModel.countDocuments({ isDeleted: false }),
            categoryModel.countDocuments()
        ]);

        const recentBlogs = await blogModel.find({ isDeleted: false })
            .populate('author', 'name')
            .sort({ createdAt: -1 })
            .limit(5);

        const recentUsers = await authModel.find({ role: 'user' })
            .sort({ createdAt: -1 })
            .limit(5);

        res.render('admin/dashboard', {
            stats: { userCount, blogCount, categoryCount },
            recentBlogs,
            recentUsers
        });
    } catch (error) {
        req.flash('error_msg', 'Error loading dashboard');
        res.redirect('/dashboard');
    }
};

// Category Management
const renderCategories = async (req, res) => {
    const categories = await categoryModel.find();
    res.render('admin/categories/index', { categories });
};

const renderCreateCategory = (req, res) => {
    res.render('admin/categories/create');
};

const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        await categoryModel.create({ name, description });
        req.flash('success_msg', 'Category created successfully');
        res.redirect('/admin/categories');
    } catch (error) {
        req.flash('error_msg', 'Error creating category');
        res.redirect('/admin/categories/create');
    }
};

const renderEditCategory = async (req, res) => {
    const category = await categoryModel.findById(req.params.id);
    res.render('admin/categories/edit', { category });
};

const updateCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        await categoryModel.findByIdAndUpdate(req.params.id, { name, description });
        req.flash('success_msg', 'Category updated successfully');
        res.redirect('/admin/categories');
    } catch (error) {
        req.flash('error_msg', 'Error updating category');
        res.redirect(`/admin/categories/edit/${req.params.id}`);
    }
};

const deleteCategory = async (req, res) => {
    try {
        await categoryModel.findByIdAndDelete(req.params.id);
        req.flash('success_msg', 'Category deleted successfully');
        res.redirect('/admin/categories');
    } catch (error) {
        req.flash('error_msg', 'Error deleting category');
        res.redirect('/admin/categories');
    }
};

// User Management
const renderUsers = async (req, res) => {
    const users = await authModel.find({ role: 'user' });
    res.render('admin/users/index', { users });
};

const deleteUser = async (req, res) => {
    try {
        const user = await authModel.findById(req.params.id);
        if (user && user.profileImage) {
            const imgPath = user.profileImage.startsWith('/') ? user.profileImage.substring(1) : user.profileImage;
            const filePath = path.join(__dirname, '../../public', imgPath);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
        await authModel.findByIdAndDelete(req.params.id);
        req.flash('success_msg', 'User deleted successfully');
        res.redirect('/admin/users');
    } catch (error) {
        req.flash('error_msg', 'Error deleting user');
        res.redirect('/admin/users');
    }
};

// Blog Management
const renderBlogs = async (req, res) => {
    const blogs = await blogModel.find({ isDeleted: false }).populate('author', 'name').populate('category', 'name');
    res.render('admin/blogs/index', { blogs });
};

const renderEditBlog = async (req, res) => {
    try {
        const blog = await blogModel.findById(req.params.id);
        const categories = await categoryModel.find();
        res.render('admin/blogs/edit', { blog, categories });
    } catch (error) {
        req.flash('error_msg', 'Error loading blog');
        res.redirect('/admin/blogs');
    }
};

const updateBlog = async (req, res) => {
    try {
        const { title, description, category } = req.body;
        const blog = await blogModel.findById(req.params.id);
        
        if (title) blog.title = title;
        if (description) blog.description = description;
        if (category) blog.category = category;

        if (req.file) {
            if (blog.image) {
                const imgPath = blog.image.startsWith('/') ? blog.image.substring(1) : blog.image;
                const oldImagePath = path.join(__dirname, '../../public', imgPath);
                if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
            }
            blog.image = `/uploads/${req.file.filename}`;
        }

        await blog.save();
        req.flash('success_msg', 'Blog updated successfully by admin');
        res.redirect('/admin/blogs');
    } catch (error) {
        req.flash('error_msg', 'Error updating blog');
        res.redirect('/admin/blogs');
    }
};

const hardDeleteBlog = async (req, res) => {
    try {
        const blog = await blogModel.findById(req.params.id);
        if (blog && blog.image) {
            const imgPath = blog.image.startsWith('/') ? blog.image.substring(1) : blog.image;
            const imagePath = path.join(__dirname, '../../public', imgPath);
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }
        await blogModel.findByIdAndDelete(req.params.id);
        req.flash('success_msg', 'Blog permanently deleted');
        res.redirect('/admin/blogs');
    } catch (error) {
        req.flash('error_msg', 'Error deleting blog');
        res.redirect('/admin/blogs');
    }
};

module.exports = {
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
};
