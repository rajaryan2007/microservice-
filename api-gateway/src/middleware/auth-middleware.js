const jwt = require("jsonwebtoken");
const logger = require("../utils/logger"); // adjust path

const validateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]; 
  const token = authHeader && authHeader.split(" ")[1]; // Expecting "Bearer <token>"

  if (!token) {
    logger.warn("Access attempt without token!");
    return res.status(401).json({
      message: "Authentication required",
      success: false,
    });
  }

jwt.verify(token, process.env.JWT_SECRET_KEY, (err, user) => {
  if (err) {
    logger.error("JWT verification failed:", err); // 👈 log the real error
    return res.status(401).json({
      message: "Invalid or expired token!",
      success: false,
    });
  }

  logger.info("Decoded JWT payload:", user);
  req.user = user;
  next();
});

}

module.exports = { validateToken };
