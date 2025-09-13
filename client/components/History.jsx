import { useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom"
import axios from "axios"
import React from 'react';
import { Link } from "react-router-dom";
import { useUser } from '../src/context/UserContext.jsx';
import { useSocket } from '../src/context/SocketContext.jsx';
import Navbar from './Navbar.jsx';
import "../../design/css/history.css"

const History = () => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        console.log('User:', user);

        const fetchHistory = async () => {
            if (user) {
                try {
                    const response = await axios.get(`http://localhost:8000/history/${user.username}`);
                    console.log('API Response:', response.data);
                    setGames(response.data);
                    console.log(response.data)

                } catch (err) {
                    console.error('Error fetching history:', err);
                } finally {
                    setLoading(false);
                }
            }
        }

        if (user) {
            fetchHistory();
        }
    }, [user]);

    const handleGameClick = (game_id) => {
        navigate(`/history/${game_id}`);
    };
    const getOpponentUsername = (game) => {
        return game.player1_id?.username || game.player2_id?.username || "Unknown";
    };
    const didUserWin = (game) => {
        return user.username === game.result;
    };


    if (!user) {
        return null;
    }


    return (
        <>
            <Navbar />
            <main className="history-container">
                <h1 className="history-title">Your Game History</h1>
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>

                    <ul className="history-list">
                        {games.length > 0 ? (
                            games
                            .filter((game) => game.result !== "pending")
                            .map((game) => (
                                <li key={game._id}>
                                    <a href="#" onClick={() => handleGameClick(game._id)}>
                                        Game #{game._id} Opponent: {getOpponentUsername(game)} {didUserWin(game) ? "Won" : "Lost"}
                                    </a>
                                </li>
                            ))
                        ) : (
                            <li>No games found</li>
                        )}
                    </ul>
                </div>

            </main>
        </>
    );
}

export default History;
