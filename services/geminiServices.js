const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateSQL = async (question, tableName) => {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    let prompt = "";

    if (tableName === "employees") {
      prompt = `
You are an SQLite Expert.

Database: SQLite

Table: employees

Columns:
employee_id
name
department_id
salary
age

Generate ONLY SQLite SELECT query.

Rules:
1. Return ONLY SQL.
2. No explanation.
3. No markdown.
4. Only SELECT queries.

Question:
${question}
`;
    }

    else if (tableName === "departments") {
      prompt = `
You are an SQLite Expert.

Database: SQLite

Table: departments

Columns:
department_id
department_name
location

Generate ONLY SQLite SELECT query.

Rules:
1. Return ONLY SQL.
2. No explanation.
3. No markdown.
4. Only SELECT queries.

Question:
${question}
`;
    }

    else if (tableName === "projects") {
      prompt = `
You are an SQLite Expert.

Database: SQLite

Table: projects

Columns:
project_id
employee_id
project_name
start_date
status
budget

Generate ONLY SQLite SELECT query.

Rules:
1. Return ONLY SQL.
2. No explanation.
3. No markdown.
4. Only SELECT queries.

Question:
${question}
`;
    }

    const result = await model.generateContent(prompt);

    let sql = result.response.text().trim();

    sql = sql.replace(/```sql/g, "");
    sql = sql.replace(/```/g, "");
    sql = sql.trim();

    console.log("Generated SQL:");
    console.log(sql);

    return sql;

  } catch (error) {
    console.error(error);
    throw error;
  }
};

module.exports = {
  generateSQL,
};