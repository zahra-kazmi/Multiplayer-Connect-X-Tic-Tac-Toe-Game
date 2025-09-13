import { useEffect, useState, useRef } from 'react'
import { useNavigate } from "react-router-dom"
import axios from "axios"
import React from 'react';
import { Link } from "react-router-dom";
import { useUser } from '../src/context/UserContext.jsx';
import { useSocket } from '../src/context/SocketContext.jsx';
import Navbar from './Navbar.jsx';
import "../../design/css/waiting.css"
// import { io } from "socket.io-client";
// const url = "ws://localhost:8000";

const Waiting = () => {

    // useEffect(() => {
    //     // const socketClient = io(url)
    //     // socketClient.on('connect_error', (err) => {
    //     //     console.log("Connection Refused: ", err.message)

    //     // });
    const { user } = useUser();
    const navigate = useNavigate();
    const { socketClient } = useSocket();  // Access socket from context
    const emittedRef = useRef(false);  
    const [matchFound, setMatchFound] = useState(null);
    const [opponent, setOpponent] = useState(null);
    const [pfp, setPfp] = useState(null);

    useEffect(() => {
        if (user && user.username && socketClient) {
            if (!socketClient) return;  // Ensure socketClient is available
            if (emittedRef.current)  return; 

            const handleStartGame = ({ game_id, opponent, profile_pic_url, current_turn, color2, self_socket_id, opp_socket_id }) => {
                console.log("My room: ", game_id);
                socketClient.emit('cancel_match', user.username);

                setMatchFound(true);
                setOpponent(opponent);
                setPfp(profile_pic_url);

                setTimeout(() => {
                    navigate(`/newgame/${game_id}`, {
                        state: { game_id, opponent, profile_pic_url, current_turn, color2, self_socket_id, opp_socket_id }
                    });
                }, 5000);
            };

            socketClient.emit('find_match', user.username);
            socketClient.on('start_game', handleStartGame);

            return () => {
                socketClient.off('start_game', handleStartGame);
                socketClient.emit('cancel_match', user.username);
              };
        }
    }, [socketClient, navigate, user, matchFound]); // check dependencies

    const handleCancel = () => {
        if (user) {
            if (socketClient) {
                socketClient.emit('cancel_match', user.username);
                navigate("/home");
            }
        }
    };

    if (!user) {
        return null
    }

    return (
        <>
            <Navbar />
            {!matchFound ?
                (
                    <main className="waiting-container">
                        <h1 className="waiting-title">Waiting for Opponent…</h1>
                        <p className="waiting-subtitle">Matchmaking in progress</p>

                        <button id="cancelBtn" className="btn btn-secondary" onClick={handleCancel}>Cancel</button>
                    </main>
                )
                :
                (
                    <main className="found-container">
                        <h1 className="found-title">Match Found!</h1>
                        <div className="opponent-info">
                            <img src={pfp || "https://png.pngtree.com/element_our/20200610/ourmid/pngtree-character-default-avatar-image_2237203.jpg"} alt="Opponent Pic" width="300" height="300" />
                            <p className="opponent-name">{opponent}</p>
                        </div>
                        <p className="found-subtitle">Game is about to start…</p>
                    </main>
                )}
        </>
    )
}

export default Waiting;