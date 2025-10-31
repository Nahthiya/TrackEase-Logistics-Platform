import React, { useEffect, useState, useRef } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const getMonthName = (monthNumber) => {
  const date = new Date();
  date.setMonth(monthNumber - 1);
  return date.toLocaleString("default", { month: "long" });
};

const ReportModal = ({ onClose }) => {
  const [reportData, setReportData] = useState(null);
  const reportRef = useRef();

  useEffect(() => {
    const fetchReportData = async () => {
      const response = await fetch("http://localhost:5001/api/reports/summary");
      const data = await response.json();
      setReportData(data);
    };

    fetchReportData();
  }, []);

  const downloadPDF = () => {
    html2canvas(reportRef.current, { scale: 2, scrollY: -window.scrollY }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      // Light header aligned further right
      pdf.setFontSize(10);
      pdf.setTextColor(150);
      pdf.text(
        `Trackease — Report for ${getMonthName(reportData.month)}`,
        pdf.internal.pageSize.getWidth() - 60, // pushed further right
        10
      );

      pdf.addImage(imgData, "PNG", 10, 20, 190, 0);
      pdf.save("performance_report.pdf");
    });
  };

  if (!reportData) return <p className="text-center p-4">Loading report...</p>;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-3xl overflow-y-auto max-h-[90vh]">
        <div ref={reportRef} className="text-gray-800 font-sans space-y-4">
          <h2 className="text-3xl font-extrabold text-center underline mb-2 pb-2">
            Performance Report for Trackease — {getMonthName(reportData.month)}
          </h2>

          <ul className="list-disc ml-6 space-y-4 text-lg leading-relaxed mt-4">
            <li>
              <strong>Customer Satisfaction:</strong> {reportData.customerSatisfaction}
            </li>
            <li>
              <strong>Total Deliveries This Month:</strong> {reportData.totalDeliveries}
            </li>
            <li>
              <strong>Top Rated Driver:</strong> {reportData.topDriver.name} (Rating:{" "}
              {reportData.topDriver.rating})
            </li>
            <li>
              <strong>Lowest Rated Driver:</strong> {reportData.lowestDriver.name} (Rating:{" "}
              {reportData.lowestDriver.rating})
            </li>
            <li>
              <strong>Feedback Rating Summary:</strong>
              <ul className="list-disc ml-8 space-y-1">
                <li>5★ ratings: {reportData.feedbackSummary.fiveStar}</li>
                <li>4★ ratings: {reportData.feedbackSummary.fourStar}</li>
                <li>3★ and below: {reportData.feedbackSummary.belowThree}</li>
              </ul>
            </li>
            <li>
              <strong>Recent Customer Feedback:</strong>
              <ul className="list-disc ml-8 italic space-y-1">
                {reportData.recentFeedback.map((fb, idx) => (
                  <li key={idx}>
                    “{fb.comment}” (Rating: {fb.rating})
                  </li>
                ))}
              </ul>
            </li>
          </ul>
        </div>

        <div className="flex justify-between mt-6">
          <button
            onClick={downloadPDF}
            className="bg-green-600 text-white px-5 py-2 rounded shadow hover:bg-green-700"
          >
            Download PDF
          </button>
          <button
            onClick={onClose}
            className="bg-red-500 text-white px-5 py-2 rounded shadow hover:bg-red-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
