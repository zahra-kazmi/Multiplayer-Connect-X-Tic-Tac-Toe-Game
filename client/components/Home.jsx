import { useState } from 'react'
import { useNavigate } from "react-router-dom"
import axios from "axios"
import React from 'react';
import { Link } from "react-router-dom";
import Navbar from "./Navbar.jsx"
import { useUser } from '../src/context/UserContext.jsx';

import "../../design/css/home.css"
const Home = () => {
    return (
        <>
            <Navbar />
            <main className="home-container">
                <h1 className="home-title">Main Dashboard</h1>
                <div className="home-buttons">
                    <div><Link to="/newgame/waiting">Play</Link></div>
                    <div><Link to="/leaderboard">Leaderboard</Link></div>
                    <div><Link to="/history">History</Link></div>
                </div>
            </main>
        </>
    )
}

export default Home