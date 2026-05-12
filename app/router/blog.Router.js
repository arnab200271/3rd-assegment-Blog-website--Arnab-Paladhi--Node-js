const express = require("express");
const { createBlog, getBlogs, getSingleBlog, updateBlog, deleteBlog } = require("../controller/blog.controller");
const { authMiddleware, userMiddleware } = require("../middleware/auth");
const upload = require('../middleware/upload.middleware');
const router = express.Router();

router.post("/blogs", authMiddleware, userMiddleware, upload.single("image"), createBlog);
router.get("/blogs", getBlogs); 
router.get("/blogs/:id", getSingleBlog);
router.put("/blogs/:id", authMiddleware, userMiddleware, upload.single("image"), updateBlog);
router.delete("/blogs/:id", authMiddleware, userMiddleware, deleteBlog);

module.exports = router;