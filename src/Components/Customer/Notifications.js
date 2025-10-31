import React, { useState, useEffect } from "react";
import { FaBell } from "react-icons/fa";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      const customerId = localStorage.getItem("customer_id");
      if (!customerId) return;

      try {
        const response = await fetch(
          `http://localhost:5001/api/notifications/customer-notifications/${customerId}`
        );
        const data = await response.json();
        setNotifications(data);
      } catch (error) {
        console.error("❌ Failed to fetch notifications:", error);
      }
    };

    fetchNotifications();

    // Auto-refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-gradient-to-br from-gray-50 to-purple-100 min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-6">
        <div className="p-3 rounded-full bg-purple-600 text-white">
          <FaBell size={24} />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-wide">
          Notifications
        </h2>
      </div>

      {/* Notification List */}
      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((notification, index) => (
            <div
              key={index}
              className="flex items-center p-4 bg-white rounded-lg shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-gray-200"
            >
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-purple-200 text-purple-600 mr-4">
                <FaBell size={20} />
              </div>
              <div>
                <p className="text-gray-800 font-medium text-lg">
                  {notification.message}
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  {new Date(notification.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-600 text-center text-lg">
            No notifications yet.
          </p>
        )}
      </div>
    </div>
  );
};

export default Notifications;
