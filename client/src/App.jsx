// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
import './App.css'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { UserProvider } from './context/UserContext.jsx'
import { SocketProvider } from './context/SocketContext.jsx'
import Signup from "../components/Signup.jsx"
import Login from "../components/Login.jsx"
import Home from "../components/Home.jsx"
import Welcome from "../components/Welcome.jsx"

import "../../design/css/signup.css"
import "../../design/css/login.css"
import "../../design/css/welcome.css"
import "../../design/css/home.css"
import User from '../../server/models/User.js'
import UpdateProfile from '../components/UpdateProfile.jsx'
import Waiting from '../components/Waiting.jsx'
import Gameplay from '../components/Gameplay.jsx'
import Leaderboard from '../components/Leaderboard.jsx'
import History from '../components/History.jsx'
import HistoryDetail from '../components/HistoryDetail.jsx'
function App() {
  return (
    <UserProvider>
      <SocketProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/home" element={<Home />} />
            <Route path="/update-profile" element={<UpdateProfile />} />
            <Route path="/newgame/waiting" element={<Waiting />} />
            <Route path="/newgame/:game_id" element={<Gameplay />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/history" element={<History />} />
            <Route path="/history/:game_id" element={<HistoryDetail />} />
            {/* <Route path="/newgame/waiting" element={
              <SocketProvider>
                <Waiting />
              </SocketProvider>
            } /> */}
          </Routes>
        </Router>
      </SocketProvider>
    </UserProvider>
  )
}

export default App
