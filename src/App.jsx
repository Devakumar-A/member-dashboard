import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import MemberPage from "./pages/MemberPage";
import LeaderPage from "./pages/LeaderPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/member/:username" element={<MemberPage />} />
      <Route path="/leader" element={<LeaderPage />} />
      {/* Redirect unknown routes to login */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

