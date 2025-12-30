import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';
import SurveyForm from './components/SurveyForm';
import SurveyPage from './pages/SurveyPage';
import AdminDashboard from './pages/AdminDashboard';
import Teachers from './pages/Teachers';

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={
            <>
              <Navbar />
              <main>
                <Home />
                {/* Keeping the old form on home for now, or we can remove it. 
                    User asked for a "special page", so maybe better to link to it.
                    I'll keep the home page simple. */}
              </main>
            </>
          } />
          <Route path="/feedback" element={<SurveyPage />} />
          <Route path="/teachers" element={<Teachers />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
