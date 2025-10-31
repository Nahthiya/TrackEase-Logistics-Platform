const express = require("express");
const db = require("../config/db");
const dotenv = require("dotenv");
const multer = require("multer");
const { verifyToken } = require("../middleware/authMiddleware");
dotenv.config();

const router = express.Router();

//Assign deliveries
router.post("/assign-delivery", (req, res) => {
  const { order_id, driver_id, customer_id, delivery_address } = req.body;

  if (!order_id || !driver_id || !customer_id || !delivery_address) {
    return res.status(400).json({ error: "All fields are required" });
  }

  //Insert the new order instead of updating an existing one
  const insertQuery = `
    INSERT INTO orders (order_id, driver_id, customer_id, delivery_address, status, created_at) 
    VALUES (?, ?, ?, ?, 'assigned', NOW())
  `;

  console.log("Executing query:", insertQuery);
  console.log("With values:", [order_id, driver_id, customer_id, delivery_address]);

  db.query(insertQuery, [order_id, driver_id, customer_id, delivery_address], (err, result) => {
    if (err) {
      console.error("Database Error:", err.message);
      return res.status(500).json({ error: err.message });
    }
    console.log(`✅ Order ID ${order_id} inserted successfully!`);
    res.json({ message: "Delivery assigned successfully" });
  });
});


// Fetch all available drivers
router.get("/drivers", (req, res) => {
  const query = "SELECT user_id, full_name FROM users WHERE role = 'driver'";

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Fetch assigned deliveries for a driver
router.get("/assigned-deliveries/:driver_id", verifyToken, (req, res) => {
  const { driver_id } = req.params;

  // Ensure the logged-in user is a driver
  if (req.user.role !== "driver") {
    return res.status(403).json({ error: "Access denied! Only drivers can access this." });
  }

  const query = `
    SELECT o.order_id, u.full_name AS customer_name, o.delivery_address, o.status, o.created_at AS assigned_at 
    FROM orders o
    JOIN users u ON o.customer_id = u.user_id
    WHERE o.driver_id = ?
  `;

  db.query(query, [driver_id], (err, results) => {
    if (err) {
      console.error("❌ Database Error:", err);
      return res.status(500).json({ error: "Database error, please try again." });
    }

    if (results.length === 0) {
      return res.json({ message: "No assigned deliveries found." });
    }

    res.json(results);
  });
});

// Fetch all available customers
router.get("/customers", (req, res) => {
  const query = "SELECT user_id, full_name FROM users WHERE role = 'customer'";

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// View orders on admin UI
router.get("/all-orders", (req, res) => {
  const query = `
    SELECT o.order_id, u1.full_name AS customer_name, o.status, 
           COALESCE(u2.full_name, 'Pending') AS driver_name
    FROM orders o
    JOIN users u1 ON o.customer_id = u1.user_id
    LEFT JOIN users u2 ON o.driver_id = u2.user_id
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Database Error:", err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

//View orders on Driver's UI
router.get("/assigned-deliveries/:driver_id", verifyToken, (req, res) => {
  const { driver_id } = req.params;
  if (req.user.role !== "driver") {
    return res.status(403).json({ error: "Access denied" });
  }

  // Fetch orders from database
  res.json({ message: `Deliveries for driver ${driver_id}` });
});


// Update Delivery Status Route
router.put("/update-status", verifyToken, (req, res) => {
  const { order_id, status } = req.body;

  if (!order_id || !status) {
    return res.status(400).json({ error: "Order ID and status are required!" });
  }

  if (req.user.role !== "driver") {
    return res.status(403).json({ error: "Access denied! Only drivers can update status." });
  }

  const updateQuery = `UPDATE orders SET status = ? WHERE order_id = ?`;

  db.query(updateQuery, [status, order_id], (err, result) => {
    if (err) {
      console.error("❌ Database Error:", err);
      return res.status(500).json({ error: "Database error." });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Order not found." });
    }

    // After updating order status, fetch customer_id for notification
    const getCustomerQuery = `SELECT customer_id FROM orders WHERE order_id = ?`;
    db.query(getCustomerQuery, [order_id], (err2, result2) => {
      if (err2 || result2.length === 0) {
        console.error("❌ Error fetching customer for order:", err2);
        return res.json({ message: `Order #${order_id} status updated.` });
      }

      const customer_id = result2[0].customer_id;
      let message = "";

      // Conditions now match your DB exactly:
      if (status === "Assigned") {
        message = `Order #${order_id} has been assigned to a delivery. It'll soon be on its way.`;
      } else if (status === "En Route") {
        message = `Order #${order_id} is on the way!`;
      } else if (status === "Delivered") {
        message = `Order #${order_id} has been delivered successfully!`;
      } else {
        message = `Order #${order_id} status updated to '${status}'.`;
      }

      console.log(`Inserting notification for customer ${customer_id}: ${message}`);

      const insertNotifQuery = `
        INSERT INTO customer_notifications (customer_id, order_id, message)
        VALUES (?, ?, ?)
      `;
      db.query(insertNotifQuery, [customer_id, order_id, message], (err3) => {
        if (err3) {
          console.error("❌ Failed to insert customer notification:", err3);
        } else {
          console.log("✅ Customer notification inserted successfully.");
        }
        res.json({ message: `Order #${order_id} status updated and notification recorded.` });
      });
    });
  });
});


//proof of delivery - drivers side
// Configure Multer to store images in "uploads/"
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");  // ✅ Ensure "uploads/" directory exists
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// Submit Proof of Delivery API
router.post("/proof", upload.single("photo"), (req, res) => {
  const { order_id, customer_signature } = req.body;
  const photo_url = req.file ? `/uploads/${req.file.filename}` : null;

  if (!order_id || !photo_url || !customer_signature) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // Check if order exists in `orders` table
  const checkOrderQuery = "SELECT order_id FROM orders WHERE order_id = ?";
  db.query(checkOrderQuery, [order_id], (err, results) => {
    if (err) {
      console.error("Database Error:", err);
      return res.status(500).json({ error: "Database error, please try again" });
    }

    if (results.length === 0) {
      console.error("Order ID not found:", order_id);
      return res.status(400).json({ error: "Invalid Order ID: No matching order found" });
    }

    // Insert proof of delivery
    const insertQuery = "INSERT INTO proof_of_delivery (order_id, photo_url, customer_signature) VALUES (?, ?, ?)";
    db.query(insertQuery, [order_id, photo_url, customer_signature], (err, result) => {
      if (err) {
        console.error("Database Error:", err);
        return res.status(500).json({ error: "Database error, please try again" });
      }
      res.json({ message: "Proof of delivery submitted successfully!" });
    });
  });
});


//Fetch All Orders
router.get("/orders", (req, res) => {
  const query = "SELECT * FROM orders";

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Database Error:", err);
      return res.status(500).json({ error: "Database error, please try again" });
    }

    res.json(results);
  });
});
// ✅ Fetch all orders with driver assignment details
router.get("/all-orders", (req, res) => {
  const query = `
    SELECT o.order_id, u1.full_name AS customer_name, o.status, 
           COALESCE(u2.full_name, 'Pending') AS driver_name
    FROM orders o
    JOIN users u1 ON o.customer_id = u1.user_id
    LEFT JOIN users u2 ON o.driver_id = u2.user_id
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Database Error:", err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

router.get("/track/:orderId", (req, res) => {
  const { orderId } = req.params;

  console.log(`🔍 Searching for Order ID: ${orderId}`); // Debugging log

  const sql = `
    SELECT o.order_id, o.status, o.delivery_address, o.created_at, 
           u.user_id AS driver_id, u.full_name AS driver_name
    FROM orders o
    LEFT JOIN users u ON o.driver_id = u.user_id
    WHERE o.order_id = ?;
  `;

  db.query(sql, [orderId], (err, result) => {
    if (err) {
      console.error("❌ Database Error:", err);
      return res.status(500).json({ message: "Server Error" });
    }

    console.log("🔎 Query Result:", result); // Debugging log

    if (result.length === 0) {
      console.log("🚨 Order Not Found:", orderId);
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({
      orderId: result[0].order_id,
      status: result[0].status,
      deliveryAddress: result[0].delivery_address,
      createdAt: result[0].created_at,
      driver: {
        id: result[0].driver_id,
        name: result[0].driver_name || "Not Assigned",
      },
      progress:
        result[0].status === "assigned"
          ? 0
          : result[0].status === "Out for Delivery"
          ? 1
          : 2,
    });
  });
});

// Get assigned orders for a specific driver (to show in dropdown)
router.get("/completed-orders", (req, res) => {
  const query = `
    SELECT o.order_id, u.full_name AS driver_name 
    FROM orders o 
    JOIN users u ON o.driver_id = u.user_id 
    WHERE o.status = 'Delivered'
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

router.get("/all-feedback", (req, res) => {
  const query = `
    SELECT cf.order_id, cf.rating, cf.comment, cu.full_name AS customer_name, 
           dr.full_name AS driver_name, cf.created_at
    FROM customer_feedback cf
    JOIN orders o ON cf.order_id = o.order_id
    JOIN users cu ON o.customer_id = cu.user_id
    LEFT JOIN users dr ON o.driver_id = dr.user_id
    ORDER BY cf.created_at DESC
  `;

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

router.post("/feedback", (req, res) => {
  const { order_id, customer_id, rating, comment } = req.body;

  if (!order_id || !customer_id || !rating || !comment) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const query = `
    INSERT INTO customer_feedback (order_id, customer_id, rating, comment, created_at)
    VALUES (?, ?, ?, ?, NOW())
  `;

  db.query(query, [order_id, customer_id, rating, comment], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Feedback submitted successfully!" });
  });
});


module.exports = router;
