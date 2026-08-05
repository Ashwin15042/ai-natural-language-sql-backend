const db = require("../config/db");
const { generateSQL } = require("../services/geminiServices");

const askQuestion = async (req, res) => {
  try {
    const { question, tableName } = req.body;

    if (!question || !tableName) {
      return res.status(400).json({
        success: false,
        message: "Question and tableName are required",
      });
    }

    // Generate SQL using Gemini
    const sqlQuery = await generateSQL(question, tableName);

    console.log("Generated SQL:", sqlQuery);

    // Execute SQL
    db.all(sqlQuery, [], (err, rows) => {
      if (err) {
        console.error(err);

        return res.status(400).json({
          success: false,
          message: "SQL Execution Failed",
          error: err.message,
          sql: sqlQuery,
        });
      }

      res.json({
        success: true,
        sql: sqlQuery,
        data: rows,
      });
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

module.exports = {
  askQuestion,
};