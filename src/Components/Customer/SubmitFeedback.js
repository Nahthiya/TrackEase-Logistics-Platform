import React, { useState, useEffect } from "react";
import { FaStar } from "react-icons/fa";

const SubmitFeedback = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const fetchCompletedOrders = async () => {
      try {
        const res = await fetch("http://localhost:5001/api/orders/completed-orders");
        const data = await res.json();
        console.log("✅ Fetched completed orders: ", data);
        setOrders(data);
      } catch (err) {
        console.error("❌ Error fetching orders:", err);
      }
    };

    fetchCompletedOrders();
  }, []);

  const handleOrderChange = (e) => {
    const selectedOrderId = parseInt(e.target.value);
    const order = orders.find((order) => order.order_id === selectedOrderId);
    setSelectedOrder(order || null);
    console.log("✅ Selected order set: ", order);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const customerId = localStorage.getItem("customer_id");

    console.log("🚀 Submitting with data:", {
      order_id: selectedOrder?.order_id,
      rating,
      feedback,
      customerId,
    });

    if (!selectedOrder || rating === 0 || !feedback.trim() || !customerId) {
      alert("Please select an order, rate, and write feedback before submitting.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5001/api/orders/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: selectedOrder.order_id,
          customer_id: customerId,
          rating,
          comment: feedback,
        }),
      });

      if (response.ok) {
        alert("🎉 Feedback submitted successfully!");
        setSelectedOrder(null);
        setFeedback("");
        setRating(0);
      } else {
        const errorData = await response.json();
        console.error("❌ Submission failed:", errorData);
        alert("Failed to submit feedback. Please try again.");
      }
    } catch (err) {
      console.error("❌ Error submitting feedback:", err);
      alert("Server error while submitting feedback.");
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-200 via-purple-300 to-pink-200 min-h-screen p-6 flex items-center justify-center">
      <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-lg w-full">
        <h2 className="text-4xl font-extrabold mb-6 text-center text-gray-800 tracking-wide">
          📝 Rate Your Delivery
        </h2>

        <div className="mb-4">
          <label className="block mb-2 font-semibold text-gray-700">
            Select Order ID:
          </label>
          <select
            className="w-full p-3 border border-gray-300 rounded-lg"
            value={selectedOrder?.order_id || ""}
            onChange={handleOrderChange}
          >
            <option value="">-- Select Order ID --</option>
            {orders.map((order) => (
              <option key={order.order_id} value={order.order_id}>
                {order.order_id}
              </option>
            ))}
          </select>
        </div>

        {selectedOrder && (
          <div className="bg-gradient-to-r from-purple-200 to-pink-200 p-4 rounded-xl shadow-lg mb-6">
            <p className="text-lg font-medium text-gray-700">
              Order ID: <span className="font-bold">{selectedOrder.order_id}</span>
            </p>
            <p className="text-lg font-medium text-gray-700 mt-2">
              Driver: <span className="font-bold">{selectedOrder.driver_name}</span>
            </p>
          </div>
        )}

        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
            How would you rate your delivery experience?
          </h3>
          <div className="flex space-x-3 justify-center">
            {[1, 2, 3, 4, 5].map((star) => (
              <FaStar
                key={star}
                size={40}
                className={`cursor-pointer transition-transform duration-200 ${
                  (hoverRating || rating) >= star
                    ? "text-yellow-400 scale-125"
                    : "text-gray-300"
                }`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              />
            ))}
          </div>
        </div>

        <div className="mb-6">
          <textarea
            className="w-full p-5 border border-gray-300 rounded-lg shadow-md"
            placeholder="Write your feedback here..."
            rows="4"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          ></textarea>
        </div>

        <button
          onClick={handleSubmit}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-bold hover:shadow-xl hover:scale-105 transition-all duration-300"
        >
          Submit Feedback
        </button>
      </div>
    </div>
  );
};

export default SubmitFeedback;
