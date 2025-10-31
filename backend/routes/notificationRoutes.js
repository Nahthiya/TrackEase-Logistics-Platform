const express = require("express");
const db = require("../config/db");

const router = express.Router();

//Fetch all available drivers
router.get("/drivers", (req, res) => {
  const query = "SELECT user_id, full_name FROM users WHERE role = 'driver'";

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Database Error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Send notification to a driver 
router.post("/send-notification", (req, res) => {
  const { driver_id, message } = req.body;

  if (!driver_id || !message) {
    return res.status(400).json({ error: "Driver and message are required" });
  }
  const query = "INSERT INTO driver_notifications (driver_id, message) VALUES (?, ?)";
  db.query(query, [driver_id, message], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Notification sent successfully!" });
  });
});

// Fetch notifications for a specific driver
router.get("/driver-notifications/:driver_id", (req, res) => {
  const { driver_id } = req.params;
  const query = "SELECT message, sent_at FROM driver_notifications WHERE driver_id = ? ORDER BY sent_at DESC";
  db.query(query, [driver_id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Fetch customer notifications
router.get("/customer-notifications/:customerId", (req, res) => {
  const { customerId } = req.params;

  const query = `
    SELECT message, created_at 
    FROM customer_notifications 
    WHERE customer_id = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [customerId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

module.exports = router;
