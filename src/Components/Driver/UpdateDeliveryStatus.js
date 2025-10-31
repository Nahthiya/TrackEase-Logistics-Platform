import React, { useState } from "react";

const UpdateDeliveryStatus = () => {
  const [orderId, setOrderId] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage("");

    const token = localStorage.getItem("token"); 

    try {
      const response = await fetch("http://localhost:5001/api/deliveries/update-status", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, 
        },
        body: JSON.stringify({ order_id: orderId, status }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage(`✅ ${data.message}`);
        setOrderId("");
        setStatus("");
      } else {
        setMessage(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      setMessage("❌ Failed to update status. Please try again.");
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">✅ Update Delivery Status</h2>
      {message && <p className="mb-4 text-center font-semibold">{message}</p>}
      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <label className="block font-medium text-gray-700">Order ID</label>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Enter Order ID"
            className="w-full p-3 border rounded"
            required
          />
        </div>
        <div>
          <label className="block font-medium text-gray-700">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full p-3 border rounded"
            required
          >
            <option value="">Select Status</option>
            <option value="En Route">En Route</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>
        <button className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700">
          Update Status
        </button>
      </form>
    </div>
  );
};

export default UpdateDeliveryStatus;
