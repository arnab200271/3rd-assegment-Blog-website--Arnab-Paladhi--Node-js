const blogModel = require("../model/blog.Model");
const categoryModel = require("../model/category.Model");
const fs = require('fs');
const path = require('path');

const createBlog = async (req, res) => {
    try {
        const { category, title, description } = req.body;
        if (!category || !title || !description) {
            return res.status(400).json({ success: false, message: "All fields are required" });
        }

        const categoryExist = await categoryModel.findById(category);
        if (!categoryExist) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }

        const image = req.file ? `/uploads/${req.file.filename}` : "";

        const blog = await blogModel.create({
            author: req.user.id,
            category,
            title,
            description,
            image,
            status: "published" // default to published 
        });

        return res.status(201).json({ success: true, data: blog, message: "Blog created successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const getBlogs = async (req, res) => {
    try {
        const query = { isDeleted: false };


        if (req.user && req.user.role !== 'admin') {

            query.author = req.user.id;
        }

        const blogs = await blogModel.find(query).populate("category", "name").populate("author", "name email");
        return res.status(200).json({ success: true, data: blogs });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const getPublicBlogs = async (req, res) => {
    try {
        const blogs = await blogModel.find({ isDeleted: false, status: 'published' })
            .populate("category", "name")
            .populate("author", "name profileImage");
        return res.status(200).json({ success: true, data: blogs });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}

const getSingleBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const blog = await blogModel.findById(id).populate("category", "name").populate("author", "name profileImage");
        if (!blog || blog.isDeleted) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        return res.status(200).json({ success: true, data: blog });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const updateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category } = req.body;
        const blog = await blogModel.findById(id);

        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }

        if (req.user.role !== 'admin' && blog.author.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Unauthorized" });
        }

        if (category) {
            const categoryExist = await categoryModel.findById(category);
            if (!categoryExist) return res.status(404).json({ success: false, message: "Category not found" });
            blog.category = category;
        }

        if (title) blog.title = title;
        if (description) blog.description = description;

        if (req.file) {
            // Delete old image
            if (blog.image) {
                const imgPath = blog.image.startsWith('/') ? blog.image.substring(1) : blog.image;
                const oldImagePath = path.join(__dirname, '../../public', imgPath);
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
            }
            blog.image = `/uploads/${req.file.filename}`;
        }

        await blog.save();
        return res.status(200).json({ success: true, data: blog, message: "Blog updated successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const blog = await blogModel.findById(id);

        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }

        if (req.user.role === 'admin') {
            // Hard delete for admin
            if (blog.image) {
                const imgPath = blog.image.startsWith('/') ? blog.image.substring(1) : blog.image;
                const imagePath = path.join(__dirname, '../../public', imgPath);
                if (fs.existsSync(imagePath)) {
                    fs.unlinkSync(imagePath);
                }
            }
            await blogModel.findByIdAndDelete(id);
            return res.status(200).json({ success: true, message: "Blog deleted by admin" });
        } else {
            // Soft delete for user
            if (blog.author.toString() !== req.user.id) {
                return res.status(403).json({ success: false, message: "Unauthorized" });
            }
            blog.isDeleted = true;
            await blog.save();
            return res.status(200).json({ success: true, message: "Blog soft deleted successfully" });
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

module.exports = {
    createBlog,
    getBlogs,
    getPublicBlogs,
    getSingleBlog,
    updateBlog,
    deleteBlog
};
