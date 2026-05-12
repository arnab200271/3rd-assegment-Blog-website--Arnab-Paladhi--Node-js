const authModel = require("../model/auth.Model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const fs = require('fs');
const path = require('path');

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ status: false, message: "All fields are required" });
        }

        const existEmail = await authModel.findOne({ email });
        if (existEmail) {
            return res.status(400).json({ status: false, message: "Email already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const profileImage = req.file ? `/uploads/${req.file.filename}` : "";

        const user = new authModel({
            name,
            email,
            password: hashedPassword,
            profileImage
        });

        await user.save();
        return res.status(201).json({ status: true, message: "Registration successful" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ status: false, message: "All fields are required" });
        }

        const user = await authModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ status: false, message: "User not found" });
        }

        if (user.isBlocked) {
            return res.status(403).json({ status: false, message: "Account blocked" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ status: false, message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "24h" }
        );

        res.cookie('token', token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });

        return res.status(200).json({
            status: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

const logout = async (req, res) => {
    res.clearCookie('token');
    if (req.xhr || req.headers.accept.indexOf('json') > -1) {
        return res.status(200).json({ status: true, message: "Logged out successfully" });
    }
    res.redirect('/');
};

const getUsers = async (req, res) => {
    try {
        const users = await authModel.find({ role: 'user' }).select("-password");
        return res.status(200).json({ status: true, data: users });
    } catch (error) {
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await authModel.findById(id);
        if (user && user.profileImage) {
            const imgPath = user.profileImage.startsWith('/') ? user.profileImage.substring(1) : user.profileImage;
            const filePath = path.join(__dirname, '../../public', imgPath);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
        await authModel.findByIdAndDelete(id);
        return res.status(200).json({ status: true, message: "User deleted successfully" });
    } catch (error) {
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

module.exports = {
    register,
    login,
    logout,
    getUsers,
    deleteUser
};
