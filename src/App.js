import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./Pages/LandingPage";
import Admin from "./Pages/Admin";
import AdminDashboard from "./Components/Admin/AdminDashboard";
import DriverDashboard from "./Pages/DriverDashboard";
import CustomerPortal from "./Pages/CustomerPortal";
import Register from "./Components/Register";
import LoginPage from "./Pages/LoginPage"; 

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<LoginPage />} />  
        <Route path="/admin" element={<Admin />} />
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/driver-dashboard" element={<DriverDashboard />} />
        <Route path="/customer-portal" element={<CustomerPortal />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
