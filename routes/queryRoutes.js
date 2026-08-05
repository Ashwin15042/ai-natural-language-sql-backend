const express = require("express");
const router = express.Router();

const { askQuestion } = require("../controllers/queryController");

// POST /api/query
router.post("/query", askQuestion);

module.exports = router;