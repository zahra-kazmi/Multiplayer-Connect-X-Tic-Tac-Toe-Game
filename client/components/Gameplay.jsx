import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import React from 'react';
import { Link } from "react-router-dom";
import { useUser } from '../src/context/UserContext.jsx';
import { useSocket } from '../src/context/SocketContext.jsx';
import Navbar from './Navbar.jsx';
import Navbar2 from './Navbar_gameplay.jsx';
import "../../design/css/gameplay.css"


const Gameplay = () => {
    const [refreshCoins, setRefreshCoins] = useState(0);

    const navigate = useNavigate()
    const [grid, setGrid] = useState([]);
    const { user, logout } = useUser();
    const [url, setUrl] = useState("")
    const [coins, setCoins] = useState(-1)
    const [turn, setTurn] = useState("")
    const { socketClient } = useSocket();
    const [coinsFetched, setCoinsFetched] = useState(false);

    const location = useLocation();
    const { game_id, opponent, profile_pic_url, current_turn, color2, self_socket_id, opp_socket_id } = location.state || {};

    //set initial turn
    useEffect(() => {
        if (user) {
            if (user.username === current_turn) {
                setTurn("Your Turn");
            } else {
                setTurn("Opponent Turn");
            }
        }
    }, [user, current_turn]);

    //get url
    useEffect(() => {
        if (user) {
            const getCoins = async () => {
                try {
                    const response = await axios.get(`http://localhost:8000/${user.username}/coins`);
                    setCoins(response.data.coins);
                    setUrl(response.data.url);
                    setCoinsFetched(true)
                } catch (err) {
                    console.log(err);
                }
            };
            getCoins();
        }
    }, [user]);


    // set grid
    useEffect(() => {
        const newGrid = [];
        for (let i = 0; i < 5; i++) {
            const row = [];
            for (let j = 0; j < 5; j++) {
                const color = 'gray'
                row.push(color);
            }
            newGrid.push(row);
        }
        console.log(newGrid);
        setGrid(newGrid);
    }, []);

    const handleCellClick = (rowIndex, cellIndex) => {
        //change color
        //check if alreadu colored
        if (turn === "Your Turn") {
            if (grid[rowIndex][cellIndex] !== 'gray') {
                return;
            }
            const newGrid = grid.map((row, r) =>
                row.map((cell, c) => {
                    if (r === rowIndex && c === cellIndex) return color2;
                    return cell;
                })
            );
            // setGrid(newGrid)
            // setTurn("Opponent Turn")
            socketClient.emit('make_move', newGrid, game_id, self_socket_id, opp_socket_id, color2)
        }

    }
    useEffect(() => {
        socketClient.on('move_made', ({ grid, status }) => {
            setGrid(grid)
            setTurn(status)
        });
        socketClient.on('game_end', async ({ grid, status }) => {
            setGrid(grid)
            const playAgainBtn = document.getElementById("playAgainBtn");
            if (playAgainBtn) {
                playAgainBtn.classList.remove("hidden");
            }
            const getAndSet = async (amount, status) => {
                try {
                    const response = await axios.get(`http://localhost:8000/${user.username}/coins`);
                    const updatedCoins = Math.max(0, response.data.coins + amount);
                    const response2 = await axios.post(`http://localhost:8000/update-stats`, { username: user.username, coins: updatedCoins, status: status });
                    setCoins(updatedCoins);
                    setTurn(status)
                } catch (err) {
                    console.log(err);
                }
            };
            if (status === "You Won") {
                await getAndSet(200, "You Won (+200 coins)")
                // setTurn("You Won (+200 coins)")
                // setCoins(coins + 200)
                // updateStats(coins + 200, "You Won")
                triggerRefresh();
            }
            else if (status === "You Lost") {
                if (coins <= 200) {
                    if (coins === 0) {
                        // setTurn("You Lost")
                        await getAndSet(-200, "You Lost")

                    }
                    else {
                        // setTurn("You Lost (-200 coins)")
                        await getAndSet(-200, "You Lost (-200 coins)")
                    }
                    // setCoins(0)
                    // updateStats(0, "You Lost")
                }
                else {
                    await getAndSet(-200, "You Lost (-200 coins)")
                    // setTurn("You Lost (-200 coins)")
                    // setCoins(coins - 200)
                    // updateStats(coins - 200, "You Lost")

                }
                triggerRefresh();
            }
            else {
                // setTurn("Draw")
                await getAndSet(0, "Draw")
                // updateStats(-1, "Draw")
                triggerRefresh();
            }
        });
        return () => {
            socketClient.off('move_made');
            socketClient.off('game_end');
        };
    }, [])
    const handleForfeit = () => {
        if (user) {
            if (socketClient) {
                socketClient.emit('forfeit', game_id, self_socket_id, opp_socket_id, user.username);
                setCoins(coins - 200)
                navigate('/home')
            }
        }
    };
    const handlePlayAgain = () => {
        socketClient.emit("play_again", user.username, game_id);
        socketClient.once("ready_for_match", () => {
            socketClient.emit("find_match", user.username);
            navigate('/newgame/waiting')
        });
    };


    useEffect(() => {
        socketClient.on('game_end1', ({ status, reason }) => {
            if (reason === 'forfeit' && status === 'You Won') {
                setTurn(status);

                setCoins(coins + 200);
                navigate('/home');
            }
        });
        return () => {
            socketClient.off('game_end1');
        };
    }, [socketClient, navigate, coins]);

    // useEffect(() => {
    //     socketClient.on('game_end', ({ status, reason }) => {
    //       if (reason === 'forfeit') {
    //         setTurn(status); 
    //       }
    //     });
    //     return () => {
    //       socketClient.off('game_end');
    //     };
    //   }, []);
    const triggerRefresh = () => {
        setRefreshCoins(prev => prev + 1);
    };

    if (!user) {
        return null;
    }
    return (
        <>

            <Navbar2 refreshCoinsTrigger={refreshCoins} />

            <main className="game-container">
                <div className="players-header">
                    <div className="player">
                        <img src={url || "https://th.bing.com/th/id/OIP.eMLmzmhAqRMxUZad3zXE5QHaHa?rs=1&pid=ImgDetMain"} alt="You" style={{ width: 100, height: 100 }} />
                        <span>{user.username}</span>
                    </div>
                    <span className="vs">VS</span>
                    <div className="player">
                        <img src={profile_pic_url || "https://th.bing.com/th/id/OIP.eMLmzmhAqRMxUZad3zXE5QHaHa?rs=1&pid=ImgDetMain"} alt="Opponent" style={{ width: 100, height: 100 }} />
                        <span>{opponent}</span>
                    </div>
                </div>
                <div className="grid">
                    {grid.map((row, rowIndex) => (
                        <div key={rowIndex} className="cell-container">
                            {row.map((color, cellIndex) => (
                                <div
                                    key={cellIndex}
                                    className="cell"
                                    onClick={() => handleCellClick(rowIndex, cellIndex)}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
                    ))}
                </div>

                <div className="status-area">
                    <p id="status">Status: <span>{turn}</span></p>
                    <button id="forfeitBtn" className="btn btn-secondary" onClick={handleForfeit}>Forfeit</button>
                    <button
                        id="playAgainBtn"
                        className="btn btn-primary hidden"
                        onClick={handlePlayAgain}
                    >
                        Play Again
                    </button>

                </div>
            </main>
        </>
    );
}

export default Gameplay;
