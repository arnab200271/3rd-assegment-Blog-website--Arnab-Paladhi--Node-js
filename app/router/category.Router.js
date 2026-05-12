const express = require("express");
const { createCategory, getCategories, updateCategory, deleteCategory } = require("../controller/category.Controller");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");
const router = express.Router();

router.post("/", authMiddleware, adminMiddleware, createCategory);
router.get("/", getCategories);
router.put("/:id", authMiddleware, adminMiddleware, updateCategory);
router.delete("/:id", authMiddleware, adminMiddleware, deleteCategory);

module.exports = router;
