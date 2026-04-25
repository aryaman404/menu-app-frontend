import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import "./App.css";
import Footer from "./components/Footer";
import { DarkModeProvider } from "./contexts/DarkModeContext";

function App() {
  return (
    <DarkModeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
        <ToastContainer position="top-right" autoClose={2000} />
        <Footer />
      </BrowserRouter>
    </DarkModeProvider>
  );
}

export default App;
