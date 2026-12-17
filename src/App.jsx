import { useAuth0 } from "@auth0/auth0-react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./App.css";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";


function App() {
  const { isAuthenticated, isLoading } = useAuth0();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen grove gap-6">
        
        <div className="brand text-3xl">
          <span className="accent">&lt;</span>
          Pass
          <span className="accent">OP/&gt;</span>
        </div>

        
        <div className="w-40 h-2 track rounded-full overflow-hidden">
          <div className="h-full w-1/2 progress animate-pulse"></div>
        </div>

        <p className="text-sm text-gray-400">Securing your vault...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      

      <Routes>
        <Route path="/" element={isAuthenticated ? <Dashboard /> : <Login />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
