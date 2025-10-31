import React, { useEffect, useState } from "react";

const DeliveryOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/deliveries/all-orders");
        const data = await response.json();
        setOrders(data);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">📦 Delivery Orders</h2>
      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length > 0 ? (
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="border-b p-3 font-semibold">Order ID</th>
              <th className="border-b p-3 font-semibold">Customer</th>
              <th className="border-b p-3 font-semibold">Status</th>
              <th className="border-b p-3 font-semibold">Driver</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.order_id}>
                <td className="p-3">#{order.order_id}</td>
                <td className="p-3">{order.customer_name}</td>
                <td className={`p-3 font-semibold ${order.status === "delivered" ? "text-green-600" : "text-yellow-600"}`}>
                  {order.status}
                </td>
                <td className="p-3">{order.driver_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No orders available.</p>
      )}
    </div>
  );
};

export default DeliveryOrders;
