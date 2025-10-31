import React, { useState, useEffect } from "react";

const AssignDrivers = () => {
  const [orderId, setOrderId] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [drivers, setDrivers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Fetch available drivers
    const fetchDrivers = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/deliveries/drivers");
        const data = await response.json();
        setDrivers(data);
      } catch (error) {
        console.error("Error fetching drivers:", error);
      }
    };

    // Fetch available customers
    const fetchCustomers = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/deliveries/customers");
        const data = await response.json();
        setCustomers(data);
      } catch (error) {
        console.error("Error fetching customers:", error);
      }
    };

    fetchDrivers();
    fetchCustomers();
  }, []);

  const assignDelivery = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch("http://localhost:5001/api/deliveries/assign-delivery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: orderId, driver_id: selectedDriver, customer_id: selectedCustomer, delivery_address: deliveryAddress }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage("Driver assigned successfully!");
        setOrderId("");
        setSelectedCustomer("");
        setDeliveryAddress("");
        setSelectedDriver("");
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage("Failed to connect to server");
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Assign Drivers</h2>
      {message && <p className="text-green-600">{message}</p>}
      <form onSubmit={assignDelivery}>
        <div className="mb-4">
          <label className="block text-gray-700">Order ID</label>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Enter Order ID"
            className="w-full p-3 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Select Customer</label>
          <select
            className="w-full p-3 border rounded"
            value={selectedCustomer}
            onChange={(e) => setSelectedCustomer(e.target.value)}
            required
          >
            <option value="">Select a Customer</option>
            {customers.map((customer) => (
              <option key={customer.user_id} value={customer.user_id}>
                {customer.full_name} (ID: {customer.user_id})
              </option>
            ))}
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Delivery Address</label>
          <input
            type="text"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            placeholder="Enter Delivery Address"
            className="w-full p-3 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Select Driver</label>
          <select
            className="w-full p-3 border rounded"
            value={selectedDriver}
            onChange={(e) => setSelectedDriver(e.target.value)}
            required
          >
            <option value="">Select a Driver</option>
            {drivers.map((driver) => (
              <option key={driver.user_id} value={driver.user_id}>
                {driver.full_name} (ID: {driver.user_id})
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="bg-blue-600 text-white py-2 px-4 rounded">
          Assign Driver
        </button>
      </form>
    </div>
  );
};

export default AssignDrivers;
