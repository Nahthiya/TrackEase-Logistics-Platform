import React, { useState, useEffect } from "react";

const PushNotifications = () => {
  const [drivers, setDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState("");
  const [message, setMessage] = useState("");

  // Fetch drivers 
  useEffect(() => {
    fetch("http://localhost:5001/api/notifications/drivers")
      .then((res) => res.json())
      .then((data) => setDrivers(data))
      .catch((err) => console.error("Error fetching drivers:", err));
  }, []);

  const handleSendNotification = (e) => {
    e.preventDefault();
    
    if (!selectedDriver || !message.trim()) {
      alert("Please select a driver and enter a message.");
      return;
    }

    fetch("http://localhost:5001/api/notifications/send-notification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ driver_id: selectedDriver, message }),
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message);
        setMessage(""); 
      })
      .catch((err) => console.error("Error sending notification:", err));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">📢 Push Notifications</h2>
      <form onSubmit={handleSendNotification}>
        {/* Driver Selection */}
        <div className="mb-4">
          <label className="block text-gray-700">Select Driver</label>
          <select
            value={selectedDriver}
            onChange={(e) => setSelectedDriver(e.target.value)}
            className="w-full p-3 border rounded bg-gray-50"
          >
            <option value="">Select Driver</option>
            {drivers.length > 0 ? (
              drivers.map((driver) => (
                <option key={driver.user_id} value={driver.user_id}>
                  {driver.full_name}
                </option>
              ))
            ) : (
              <option disabled>No drivers available</option>
            )}
          </select>
        </div>

        {/* Message Input */}
        <div className="mb-4">
          <label className="block text-gray-700">Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter your message"
            className="w-full p-3 border rounded"
          ></textarea>
        </div>

        {/* Submit Button */}
        <button className="bg-green-600 text-white py-2 px-4 rounded">
          Send Notification
        </button>
      </form>
    </div>
  );
};

export default PushNotifications;
