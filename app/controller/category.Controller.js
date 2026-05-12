const CategoryModel = require("../model/category.Model");

const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        const exist = await CategoryModel.findOne({ name });
        if (exist) {
            return res.status(400).json({ status: false, message: "Category already exists" });
        }
        const category = await CategoryModel.create({ name, description });
        return res.status(201).json({ status: true, data: category, message: "Category created successfully" });
    } catch (error) {
        return res.status(500).json({ status: false, message: "Server error" });
    }
};

const getCategories = async (req, res) => {
    try {
        const categoryData = await CategoryModel.find();
        return res.status(200).json({ status: true, data: categoryData });
    } catch (error) {
        return res.status(500).json({ status: false, message: "Server error" });
    }
};

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await CategoryModel.findByIdAndUpdate(id, req.body, { new: true });
        return res.status(200).json({ status: true, data: category, message: "Category updated successfully" });
    } catch (error) {
        return res.status(500).json({ status: false, message: "Server error" });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await CategoryModel.findByIdAndDelete(id);
        return res.status(200).json({ status: true, message: "Category deleted successfully" });
    } catch (error) {
        return res.status(500).json({ status: false, message: "Server error" });
    }
};

module.exports = {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory
};
