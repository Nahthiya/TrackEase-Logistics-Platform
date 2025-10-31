import React, { useState, useEffect, useRef } from "react";
import { FaCamera, FaSignature } from "react-icons/fa";

const ProofOfDelivery = () => {
  const [orders, setOrders] = useState([]);  
  const [selectedOrder, setSelectedOrder] = useState("");
  const [file, setFile] = useState(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/orders");
        const data = await response.json();

        if (Array.isArray(data)) {
          setOrders(data);  
        } else {
          console.error("Unexpected API response:", data);
          setOrders([]);  
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
        setOrders([]);  
      }
    };

    fetchOrders();
  }, []);

  const handleUpload = (e) => {
    e.preventDefault();
  
    if (!selectedOrder) {
      alert("❌ Please select an Order ID.");
      return;
    }
  
    if (!file) {
      alert("❌ Please select a file before uploading.");
      return;
    }
  
    //  Capture signature as Base64
    const canvas = canvasRef.current;
    const signatureDataURL = canvas.toDataURL("image/png");
  
    if (signatureDataURL === "data:," || !signatureDataURL) {
      alert("❌ Please provide a digital signature.");
      return;
    }
  
    // Prepare FormData
    const formData = new FormData();
    formData.append("order_id", selectedOrder);
    formData.append("photo", file);
    formData.append("customer_signature", signatureDataURL);
  
    fetch("http://localhost:5001/api/deliveries/proof", {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message);
        setFile(null);
        clearCanvas(); 
      })
      .catch((err) => {
        console.error("❌ Error uploading proof:", err);
        alert("Failed to upload proof of delivery.");
      });
  };
  
  
  const handleDraw = (e) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (e.buttons !== 1) return; 
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#000";
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="bg-gradient-to-br from-gray-100 to-purple-50 min-h-screen flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-lg">
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
          📦 Proof of Delivery
        </h2>

        {/* Order Selection Dropdown */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Select Order ID</h3>
          <select
            value={selectedOrder}
            onChange={(e) => setSelectedOrder(e.target.value)}
            className="w-full p-3 border rounded bg-gray-50"
          >
            <option value="">Select Order</option>
            {orders.length > 0 ? (
              orders.map((order) => (
                <option key={order.order_id} value={order.order_id}>
                  {order.order_id} - {order.customer_name}
                </option>
              ))
            ) : (
              <option disabled>No orders available</option>
            )}
          </select>
        </div>

        {/* Upload Section */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 flex items-center space-x-2">
            <FaCamera className="text-green-500" />
            <span>Upload Delivery Photo</span>
          </h3>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
          />
          {file && (
            <p className="text-sm text-gray-600 mt-2">
              Selected file: <span className="font-medium">{file.name}</span>
            </p>
          )}
        </div>

        {/* Digital Signature Section */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 flex items-center space-x-2">
            <FaSignature className="text-blue-500" />
            <span>Customer Digital Signature</span>
          </h3>
          <canvas
            ref={canvasRef}
            onMouseMove={handleDraw}
            width={400}
            height={150}
            className="border border-gray-300 rounded-lg bg-gray-50 cursor-crosshair"
          ></canvas>
          <button
            onClick={clearCanvas}
            type="button"
            className="mt-3 px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
          >
            Clear Signature
          </button>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleUpload}
          className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-all font-semibold"
        >
          Submit Proof
        </button>
      </div>
    </div>
  );
};

export default ProofOfDelivery;
