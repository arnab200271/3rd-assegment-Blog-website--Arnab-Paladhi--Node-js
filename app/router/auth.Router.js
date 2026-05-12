const express = require("express");
const { register, login, logout } = require("../controller/Authentication.Controller");
const { authMiddleware } = require("../middleware/auth");
const upload = require('../middleware/upload.middleware');
const router = express.Router();

router.post("/register", upload.single("profileImage"), register);
router.post("/login", login);
router.get("/logout", authMiddleware, logout);

module.exports = router;
