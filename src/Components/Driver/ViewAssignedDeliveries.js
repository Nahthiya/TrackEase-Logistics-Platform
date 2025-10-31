import React, { useEffect, useState } from "react";

const ViewAssignedDeliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const driverId = localStorage.getItem("user_id");  

  useEffect(() => {
    if (!driverId) {
      console.error("❌ Error: driverId is undefined!");
      return;
    }

    console.log(`Fetching assigned deliveries for driver ID: ${driverId}`);

    const fetchDeliveries = async () => {
      try {
        const response = await fetch(`http://localhost:5001/api/deliveries/assigned-deliveries/${driverId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`, 
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Server Error: ${errorText}`);
        }

        const data = await response.json();
        setDeliveries(data);
      } catch (error) {
        console.error("❌ Error fetching deliveries:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDeliveries();
  }, [driverId]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">📋 Assigned Deliveries</h2>
      {loading ? (
        <p>Loading deliveries...</p>
      ) : deliveries.length > 0 ? (
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="border-b p-3 font-semibold">Order ID</th>
              <th className="border-b p-3 font-semibold">Customer</th>
              <th className="border-b p-3 font-semibold">Delivery Address</th>
              <th className="border-b p-3 font-semibold">Status</th>
              <th className="border-b p-3 font-semibold">Assigned At</th>
            </tr>
          </thead>
          <tbody>
            {deliveries.map((delivery) => (
              <tr key={delivery.order_id}>
                <td className="p-3">#{delivery.order_id}</td>
                <td className="p-3">{delivery.customer_name}</td>
                <td className="p-3">{delivery.delivery_address}</td>
                <td className={`p-3 font-semibold ${delivery.status === "delivered" ? "text-green-600" : "text-yellow-600"}`}>
                  {delivery.status}
                </td>
                <td className="p-3">{new Date(delivery.assigned_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No deliveries assigned.</p>
      )}
    </div>
  );
};

export default ViewAssignedDeliveries;
