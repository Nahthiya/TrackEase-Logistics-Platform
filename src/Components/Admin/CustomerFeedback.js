import React, { useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";

const CustomerFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/orders/all-feedback");
        const data = await response.json();
        setFeedbacks(data);
      } catch (error) {
        console.error("Failed to fetch feedback:", error);
      }
    };

    fetchFeedbacks();
  }, []);

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Customer Feedback</h2>
      {feedbacks.length === 0 ? (
        <p className="text-gray-500">No feedback submitted yet.</p>
      ) : (
        <ul className="space-y-6">
          {feedbacks.map((fb, index) => (
            <li
              key={index}
              className="bg-gradient-to-r from-purple-100 to-indigo-100 p-4 rounded-xl shadow"
            >
              <p className="font-semibold text-gray-700 mb-1">
                Order ID: <span className="text-gray-900">{fb.order_id}</span>
              </p>
              <p className="text-gray-700 mb-1">
                Driver: <span className="font-medium">{fb.driver_name}</span>
              </p>
              <div className="flex items-center mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FaStar
                    key={star}
                    size={20}
                    className={`${
                      fb.rating >= star ? "text-yellow-400" : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <p className="text-gray-600 italic">"{fb.comment}"</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CustomerFeedback;
