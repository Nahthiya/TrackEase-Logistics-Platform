const express = require("express");
const db = require("../config/db");
const router = express.Router();

router.get("/summary", (req, res) => {
    const currentMonth = new Date().getMonth() + 1;
    const year = new Date().getFullYear();
  
    const deliveriesQuery = `
      SELECT COUNT(*) AS total
      FROM orders 
      WHERE status = 'Delivered' 
      AND MONTH(created_at) = ? 
      AND YEAR(created_at) = ?
    `;
  
    db.query(deliveriesQuery, [currentMonth, year], (err, deliveryResult) => {
      if (err) return res.status(500).json({ error: err.message });
  
      const totalDeliveries = deliveryResult[0].total;
  
      const avgRatingQuery = `SELECT ROUND(AVG(rating), 1) AS avgRating FROM customer_feedback`;
      db.query(avgRatingQuery, (errAvg, avgRatingRes) => {
        if (errAvg) return res.status(500).json({ error: errAvg.message });
        const customerSatisfaction = avgRatingRes[0].avgRating;
  
        // Continue with fetching driver stats:
        const driverStatsQuery = `
          SELECT d.user_id, d.full_name, COUNT(o.order_id) AS deliveries, 
                 ROUND(AVG(cf.rating), 1) AS avg_rating
          FROM orders o
          JOIN users d ON o.driver_id = d.user_id
          LEFT JOIN customer_feedback cf ON cf.order_id = o.order_id
          WHERE o.status = 'Delivered'
          GROUP BY d.user_id
          ORDER BY avg_rating DESC
        `;
  
        db.query(driverStatsQuery, (err2, driverStats) => {
          if (err2) return res.status(500).json({ error: err2.message });
  
          const topDriver = driverStats[0];
          const lowestDriver = driverStats[driverStats.length - 1];
  
          const feedbackSummaryQuery = `
            SELECT 
              SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) AS fiveStar,
              SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) AS fourStar,
              SUM(CASE WHEN rating <= 3 THEN 1 ELSE 0 END) AS belowThree
            FROM customer_feedback
          `;
  
          db.query(feedbackSummaryQuery, (err3, summaryResult) => {
            if (err3) return res.status(500).json({ error: err3.message });
  
            const recentFeedbackQuery = `
              SELECT comment, rating 
              FROM customer_feedback 
              ORDER BY created_at DESC 
              LIMIT 3
            `;
  
            db.query(recentFeedbackQuery, (err4, recentFeedback) => {
              if (err4) return res.status(500).json({ error: err4.message });
  
              // ✅ Final response includes dynamic customer satisfaction rating:
              res.json({
                month: currentMonth,
                customerSatisfaction: `${customerSatisfaction}/5`,
                totalDeliveries,
                topDriver: {
                  name: topDriver.full_name,
                  rating: topDriver.avg_rating,
                },
                lowestDriver: {
                  name: lowestDriver.full_name,
                  rating: lowestDriver.avg_rating,
                },
                feedbackSummary: summaryResult[0],
                recentFeedback,
              });
            });
          });
        });
      });
    });
  });
  
  module.exports = router;  