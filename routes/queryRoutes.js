const express = require("express");
const router = express.Router();

const { askQuestion } = require("../controllers/querycontroller");


router.post("/query", askQuestion);

module.exports = router;