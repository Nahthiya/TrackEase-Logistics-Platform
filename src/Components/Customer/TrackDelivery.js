import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

const TrackDelivery = () => {
  const [orderIdInput, setOrderIdInput] = useState("");
  const [orderDetails, setOrderDetails] = useState(null);
  const [error, setError] = useState("");

  // Poll the latest order status every 10 seconds
  useEffect(() => {
    if (!orderDetails) return;

    const pollOrderStatus = async () => {
      try {
        const response = await fetch(
          `http://localhost:5001/api/orders/track/${orderDetails.orderId}`
        );
        if (!response.ok) throw new Error("Failed to fetch latest order status.");

        const data = await response.json();
        console.log("📡 Updated order data from server:", data);

        let progress = 0;
        const statusLower = data.status.toLowerCase();
        if (statusLower === "assigned") progress = 0;
        else if (statusLower === "out for delivery" || statusLower === "en route") progress = 1;
        else if (statusLower === "delivered") progress = 2;

        setOrderDetails((prev) => ({
          ...prev,
          status: data.status,
          progress: progress,
        }));
      } catch (err) {
        console.error("❌ Polling error:", err);
      }
    };

    const interval = setInterval(pollOrderStatus, 10000);
    return () => clearInterval(interval);
  }, [orderDetails]);

  // Handle tracking order when user submits an order ID
  const handleTrackOrder = async () => {
    if (!orderIdInput.trim()) {
      setError("Please enter a valid Order ID.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5001/api/orders/track/${orderIdInput}`
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Order not found.");
      }

      const data = await response.json();
      console.log("🚀 Order Data:", data);

      let progress = 0;
      const statusLower = data.status.toLowerCase();
      if (statusLower === "assigned") progress = 0;
      else if (statusLower === "out for delivery" || statusLower === "en route") progress = 1;
      else if (statusLower === "delivered") progress = 2;

      setOrderDetails({
        orderId: data.orderId,
        status: data.status,
        driver: data.driver.name,
        progress: progress,
      });

      setError("");
    } catch (error) {
      console.error("❌ Fetch Error:", error);
      setError(error.message);
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-100 to-purple-200 min-h-screen p-6 flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-2xl w-full">
        <h2 className="text-4xl font-extrabold mb-6 text-center text-gray-800">
          📦 Track Your Delivery
        </h2>

        {/* Order ID Input */}
        {!orderDetails && (
          <div className="flex flex-col items-center space-y-4">
            <input
              type="text"
              placeholder="Enter Order ID"
              className="border-2 border-gray-300 p-3 rounded-lg focus:outline-none focus:border-indigo-500 w-full"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
            />
            <motion.button
              className="bg-indigo-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-600 transition"
              onClick={handleTrackOrder}
              whileTap={{ scale: 0.95 }}
            >
              Track Order
            </motion.button>
            {error && <p className="text-red-500">{error}</p>}
          </div>
        )}

        {/* Tracking Information */}
        {orderDetails && (
          <>
            <div className="bg-gradient-to-r from-purple-200 via-blue-200 to-indigo-300 p-5 rounded-xl mb-6 shadow-md">
              <p className="text-xl font-semibold text-gray-700">
                Order ID:{" "}
                <span className="font-extrabold text-gray-900">
                  {orderDetails.orderId}
                </span>
              </p>
              <p className="text-lg mt-2 text-gray-600">
                Current Status:{" "}
                <span className="font-bold text-gray-800">
                  {orderDetails.status}
                </span>
              </p>
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-gray-800">
                Delivery Progress
              </h3>
              <div className="flex items-center justify-between relative">
                <div
                  className={`w-12 h-12 rounded-full ${
                    orderDetails.progress >= 0 ? "bg-blue-500" : "bg-gray-300"
                  } flex items-center justify-center text-white text-lg font-bold shadow-lg`}
                >
                  1
                </div>
                <div
                  className={`absolute top-6 left-14 right-14 h-2 ${
                    orderDetails.progress >= 1 ? "bg-blue-500" : "bg-gray-300"
                  } rounded-full`}
                ></div>
                <div
                  className={`w-12 h-12 rounded-full ${
                    orderDetails.progress >= 1 ? "bg-blue-500" : "bg-gray-300"
                  } flex items-center justify-center text-white text-lg font-bold shadow-lg`}
                >
                  2
                </div>
                <div
                  className={`absolute top-6 left-1/2 right-2 h-2 ${
                    orderDetails.progress >= 2 ? "bg-blue-500" : "bg-gray-300"
                  } rounded-full`}
                ></div>
                <div
                  className={`w-12 h-12 rounded-full ${
                    orderDetails.progress >= 2 ? "bg-blue-500" : "bg-gray-300"
                  } flex items-center justify-center text-white text-lg font-bold shadow-lg`}
                >
                  3
                </div>
              </div>
              <div className="flex justify-between text-sm mt-4 text-gray-600">
                <span>Assigned</span>
                <span>En Route</span>
                <span>Delivered</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TrackDelivery;
