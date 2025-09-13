import { useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom"
import axios from "axios"
import React from 'react';
import { Link } from "react-router-dom";
import { useUser } from '../src/context/UserContext.jsx';
import { useSocket } from '../src/context/SocketContext.jsx';
import Navbar from './Navbar.jsx';
import "../../design/css/leaderboard.css"

const Leaderboard = () => {
    const [leaderboard, setLeaderboard] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await axios.get('http://localhost:8000/leaderboard');
                setLeaderboard(response.data); 
            } catch (err) {
                console.log('Error fetching leaderboard:', err);
            }
        };
        fetchLeaderboard();
    }, []);

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const filteredLeaderboard = leaderboard.filter(user =>
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) // Case-insensitive search
    );

    return (
        <>
            <Navbar />
            <main className="board-container">
                <h1 className="board-title">Leaderboard</h1>
                <input
                    id="searchInput"
                    type="text"
                    placeholder="Search by username…"
                    className="search-box"
                    value={searchQuery}
                    onChange={handleSearchChange}
                />
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    <table className="board-table">
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Wins</th>
                                <th>Losses</th>
                                <th>Draws</th>
                                <th>Coins</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLeaderboard.length > 0 ? (
                                filteredLeaderboard.map((user, index) => (
                                    <tr key={index}>
                                        <td>{user.username}</td>
                                        <td>{user.games_won}</td>
                                        <td>{user.games_lost}</td>
                                        <td>{user.games_drawn}</td>
                                        <td>{user.coins}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5">No users found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </main>
        </>
    );
}

export default Leaderboard;
