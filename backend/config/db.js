const mysql = require("mysql");
const dotenv = require("dotenv");

dotenv.config();

// MySQL connection pool
const db = mysql.createPool({
  connectionLimit: 10, 
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "trackease",
});

db.getConnection((err, connection) => {
  if (err) {
    console.error("MySQL Connection Failed:", err);
  } else {
    console.log("MySQL Connected Successfully!");
    connection.release();
  }
});

module.exports = db;
