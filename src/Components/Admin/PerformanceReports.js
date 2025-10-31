import React, { useState, useEffect } from "react";
import { FaSmile } from "react-icons/fa";
import ReportModal from "./ReportModal";

const PerformanceReports = () => {
  const [showModal, setShowModal] = useState(false);
  const [customerSatisfaction, setCustomerSatisfaction] = useState("...");

  useEffect(() => {
    const fetchCustomerSatisfaction = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/reports/summary");
        const data = await response.json();
        setCustomerSatisfaction(data.customerSatisfaction);
      } catch (error) {
        console.error("Error fetching customer satisfaction:", error);
      }
    };

    fetchCustomerSatisfaction();
  }, []);

  const metric = {
    title: "Customer Satisfaction",
    value: customerSatisfaction,
    icon: <FaSmile className="text-yellow-500" />,
    description: "Average customer rating based on feedback.",
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 via-purple-50 to-indigo-50 min-h-screen p-8">
      <div className="bg-white p-6 rounded-3xl shadow-lg max-w-3xl mx-auto">
        <h2 className="text-3xl font-extrabold text-gray-800 mb-6 text-center">
          📊 Performance Reports
        </h2>

        <div className="flex flex-col items-center bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl shadow-md mb-10">
          <div className="p-4 bg-white rounded-full shadow-md mb-4">{metric.icon}</div>
          <h3 className="text-xl font-semibold text-gray-800">{metric.title}</h3>
          <p className="text-4xl font-bold text-indigo-600 mt-2">{metric.value}</p>
          <p className="text-sm text-gray-500 mt-2 text-center">{metric.description}</p>
        </div>

        <div className="text-center">
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-indigo-700 transition-all font-semibold"
          >
            Generate Reports
          </button>
        </div>

        {showModal && <ReportModal onClose={() => setShowModal(false)} />}
      </div>
    </div>
  );
};

export default PerformanceReports;
