const mysql = require("mysql");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");

dotenv.config();

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "trackease_db",
});

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

/* --------------- User Registration --------------- */
exports.registerUser = (req, res) => {
  const { full_name, email, password, role } = req.body;

  if (!full_name || !email || !password || !role) {
    return res.status(400).json({ error: "All fields are required!" });
  }

  // Check if user exists
  const checkUser = "SELECT * FROM users WHERE email = ?";
  db.query(checkUser, [email], (err, results) => {
    if (err) {
      console.error("❌ Database Error:", err);
      return res.status(500).json({ error: "Database error, please try again." });
    }
    if (results.length > 0) {
      return res.status(400).json({ error: "User already exists!" });
    }

    // Hash password
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        console.error("❌ Error Hashing Password:", err);
        return res.status(500).json({ error: "Error hashing password" });
      }

      //  new user
      const insertUser = "INSERT INTO users (full_name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, NOW())";
      db.query(insertUser, [full_name, email, hashedPassword, role], (err, result) => {
        if (err) {
          console.error("❌ Database Error:", err);
          return res.status(500).json({ error: "Database error, please try again." });
        }
        res.status(201).json({ message: "User registered successfully!" });
      });
    });
  });
};

/* --------------- User Login with JWT --------------- */
exports.loginUser = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required!" });
  }
  // Fetch user by email
  const query = "SELECT user_id, full_name, role, password_hash FROM users WHERE email = ?";
  db.query(query, [email], (err, results) => {
    if (err) {
      console.error("❌ Database Error:", err);
      return res.status(500).json({ error: "Database error, please try again." });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: "Invalid email or password!" });
    }
    const user = results[0];

    // compare entered password with hashed password in DB
    bcrypt.compare(password, user.password_hash, (err, isMatch) => {
      if (err) {
        console.error("❌ Error Comparing Password:", err);
        return res.status(500).json({ error: "Error verifying password." });
      }
      if (!isMatch) {
        return res.status(401).json({ error: "Invalid email or password!" });
      }
      //  JWT Token
      const token = jwt.sign(
        { user_id: user.user_id, role: user.role }, 
        JWT_SECRET, 
        { expiresIn: "7d" } 
      );

      console.log("✅ User Logged In:", user);
      res.json({
        message: "Login successful!",
        token, 
        user_id: user.user_id,
        full_name: user.full_name,
        role: user.role,
      });
    });
  });
};

/* --------------- Get User Profile (Protected) --------------- */
exports.getUserProfile = (req, res) => {
  const userId = req.user.user_id; 

  const query = "SELECT user_id, full_name, email, role, created_at FROM users WHERE user_id = ?";
  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error("❌ Database Error:", err);
      return res.status(500).json({ error: "Database error, please try again." });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "User not found!" });
    }

    res.json(results[0]);
  });
};
