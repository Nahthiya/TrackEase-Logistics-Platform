import React, { useState, useEffect } from "react";

const DriverNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const driverId = localStorage.getItem("user_id"); 

  useEffect(() => {
    if (!driverId) {
      console.error("❌ Error: Driver ID is missing!");
      return;
    }

    // Fetch notifications for the logged-in driver
    fetch(`http://localhost:5001/api/notifications/driver-notifications/${driverId}`)
      .then((res) => res.json())
      .then((data) => setNotifications(data))
      .catch((err) => console.error("❌ Error fetching notifications:", err));
  }, [driverId]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">🔔 Notifications</h2>
      {notifications.length > 0 ? (
        <ul className="space-y-4">
          {notifications.map((notification) => (
            <li key={notification.id} className="p-3 bg-gray-100 rounded shadow">
              <p className="font-semibold">{notification.message}</p>
              <p className="text-sm text-gray-500">
                {new Date(notification.sent_at).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-600">No notifications available.</p>
      )}
    </div>
  );
};

export default DriverNotifications;
