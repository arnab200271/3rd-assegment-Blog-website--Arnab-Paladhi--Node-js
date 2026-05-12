

const Rolecheck = (allowedRole) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== allowedRole) {
      return res.status(403).json({
        status: false,
        message: "Access denied"
      });
    }
    next();
  };
};

module.exports = Rolecheck;