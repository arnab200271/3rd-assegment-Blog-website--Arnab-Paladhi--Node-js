const blogModel = require("../model/blog.Model");
const authModel = require("../model/auth.Model");
const categoryModel = require("../model/category.Model");

const renderRegister = (req, res) => {
    res.render('auth/register');
};

const renderLogin = (req, res) => {
    res.render('auth/login');
};

const renderDashboard = async (req, res) => {
    const userBlogs = await blogModel.find({ author: req.user.id, isDeleted: false }).populate('category');
    res.render('dashboard', { blogs: userBlogs });
};

const renderUsers = async (req, res) => {
    const users = await authModel.find({ role: 'user' });
    res.render('users/users', { users });
};

const renderCategoryManagement = async (req, res) => {
    const categories = await categoryModel.find();
    res.render('categories/index', { categories });
};

const renderBlogs = async (req, res) => {
    const blogs = await blogModel.find({ isDeleted: false, status: 'published' }).populate('author').populate('category').sort({ createdAt: -1 });
    const featuredBlogs = await blogModel.find({ isDeleted: false, status: 'published', image: { $ne: "" } })
        .populate('author')
        .sort({ createdAt: -1 })
        .limit(5);
    res.render('blogs/index', { blogs, featuredBlogs });
};

const renderCreateBlog = async (req, res) => {
    const categories = await categoryModel.find();
    res.render('blogs/create', { categories });
};

const renderEditBlog = async (req, res) => {
    const { id } = req.params;
    const blog = await blogModel.findById(id);
    const categories = await categoryModel.find();
    res.render('blogs/edit', { blog, categories });
};

const renderSingleBlog = async (req, res) => {
    const { id } = req.params;
    const blog = await blogModel.findById(id).populate('author').populate('category');
    res.render('blogs/single', { blog });
};

module.exports = {
    renderRegister,
    renderLogin,
    renderDashboard,
    renderUsers,
    renderCategoryManagement,
    renderBlogs,
    renderCreateBlog,
    renderEditBlog,
    renderSingleBlog
};
