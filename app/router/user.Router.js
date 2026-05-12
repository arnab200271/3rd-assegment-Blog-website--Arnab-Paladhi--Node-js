const express = require("express");
const { getUsers, deleteUser } = require("../controller/Authentication.Controller");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");
const router = express.Router();

router.get("/", authMiddleware, adminMiddleware, getUsers);
router.delete("/:id", authMiddleware, adminMiddleware, deleteUser);

module.exports = router;
