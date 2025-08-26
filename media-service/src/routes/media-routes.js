const express = require("express");
const multer = require("multer");
const router = express.Router();
const { uploadMedia,getAllMedias } = require("../controllers/media-controller");
const { authenticateRequest } = require("../middleware/atuh-middleware");
const logger = require("../utils/logger");
const { get } = require("mongoose");

// Configure multer for file upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
}).single("file");

router.post("/upload", authenticateRequest, (req, res, next) => {
  upload(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      logger.error("Multer error while uploading", err);
      return res.status(400).json({
        message: "Multer error while uploading",
        error: err.message,
      });
    } else if (err) {
      logger.error("Unexpected error during file upload", err);
      return res.status(500).json({
        message: "Unexpected error during file upload",
        error: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "No file found!",
      });
    }

    next();
  });
}, uploadMedia);

router.get("/get",authenticateRequest,getAllMedias)

module.exports = router;
