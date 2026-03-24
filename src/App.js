import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Register from './Register';
import Login from './Login'; 
import UploadSong from './UploadSong';
import HomePage from './HomePage';
import MySongs from './MySongs';
import MatchResult from './MatchResult';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">

        <header className="bg-white shadow-sm p-4 text-center">
          <h1 className="text-xl font-bold text-indigo-600">🎵 MusicMatch 💃</h1>
        </header>

        <Routes>

         <Route path="/" element={<Navigate to="/login" />} />
          
          <Route path="/register" element={<Register />} />
          
         <Route path="/login" element={<Login />} />

         <Route path="/home" element={<HomePage />} />

         <Route path="/my-songs" element={<MySongs />} />

         <Route path="/upload" element={<UploadSong />} />

         <Route path="/match" element={<MatchResult />} />
          
          <Route path="/match" element={<div className="p-10 text-center text-gray-500">匹配功能开发中...</div>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;