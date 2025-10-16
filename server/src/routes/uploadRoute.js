const express = require("express");
const multer = require("multer");
const {
  uploadAndParseXml,
  getReports,
  getReportById,
} = require("../controllers/uploadController.js");

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/upload", upload.single("file"), uploadAndParseXml);
router.get("/reports", getReports);
router.get("/reports/:id", getReportById);

module.exports = router;
