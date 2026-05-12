const userModel = require("../model/auth.Model");
const verifySecretkey = async (req, res, next) => {
  try {
    const headerKey = req.headers["x-access-secretkey"];

    if (!headerKey) {
      return res.status(403).json({
        success: false,
        message: "Secret key missing",
      });
    }

    const user = await userModel.findById(req.user.id);

    if (!user || user.secretKey !== headerKey) {
      return res.status(403).json({
        success: false,
        message: "Invalid secret key",
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

module.exports = verifySecretkey;
