import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MapSearch from "./pages/MapSearch";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/map" element={<MapSearch />} />
        <Route path="*" element={<MapSearch />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
