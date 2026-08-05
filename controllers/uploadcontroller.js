const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const db = require("../config/db");

const uploadCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No CSV file uploaded",
      });
    }

    const results = [];

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on("data", (data) => {
        results.push(data);
      })
      .on("end", () => {
        if (results.length === 0) {
          fs.unlinkSync(req.file.path);

          return res.status(400).json({
            success: false,
            message: "CSV is empty",
          });
        }

        // ----------------------------------
        // Table Name = CSV File Name
        // Example:
        // employees.csv -> employees
        // departments.csv -> departments
        // ----------------------------------

        const tableName = path
          .parse(req.file.originalname)
          .name.replace(/[^a-zA-Z0-9_]/g, "_");

        // Get columns from CSV
        const columns = Object.keys(results[0]);

        // Create table columns
        const createColumns = columns
          .map((column) => `"${column}" TEXT`)
          .join(",");

        // Don't delete old tables
        // Only create if it doesn't exist

        db.run(
          `CREATE TABLE IF NOT EXISTS "${tableName}" (${createColumns})`,
          (err) => {
            if (err) {
              fs.unlinkSync(req.file.path);

              return res.status(500).json({
                success: false,
                message: err.message,
              });
            }

            // Clear previous data inside same table
            db.run(`DELETE FROM "${tableName}"`, (deleteErr) => {
              if (deleteErr) {
                fs.unlinkSync(req.file.path);

                return res.status(500).json({
                  success: false,
                  message: deleteErr.message,
                });
              }

              const placeholders = columns.map(() => "?").join(",");

              const stmt = db.prepare(
                `INSERT INTO "${tableName}"
                (${columns.map(c => `"${c}"`).join(",")})
                VALUES (${placeholders})`
              );

              results.forEach((row) => {
                stmt.run(columns.map((column) => row[column]));
              });

              stmt.finalize((finalizeErr) => {
                fs.unlinkSync(req.file.path);

                if (finalizeErr) {
                  return res.status(500).json({
                    success: false,
                    message: finalizeErr.message,
                  });
                }

                res.json({
                  success: true,
                  message: "CSV Uploaded Successfully",
                  table: tableName,
                  totalRows: results.length,
                  columns,
                });
              });
            });
          }
        );
      });

  } catch (error) {
    console.error(error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  uploadCSV,
};