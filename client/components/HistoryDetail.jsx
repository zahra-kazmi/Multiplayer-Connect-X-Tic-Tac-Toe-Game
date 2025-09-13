import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from "axios";
import Navbar from './Navbar.jsx';
import "../../design/css/history-detail.css";
import { useUser } from '../src/context/UserContext.jsx';
const HistoryDetail = () => {
    const { game_id } = useParams();
    const { user } = useUser();
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGameDetails = async () => {
            try {
                const response = await axios.get(`http://localhost:8000/history/game/${game_id}`);
                setGame(response.data);
            } catch (err) {
                console.error('Error fetching game details:', err);
            } finally {
                setLoading(false);
            }
        };

        if (game_id) {
            fetchGameDetails();
        }
    }, [game_id]);

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!game) {
        return <div>No game found</div>;
    }

    const getOpponentUsername = () => {
        return game.player1_id?.username === game.player1_id?.username
            ? game.player2_id?.username
            : game.player1_id?.username;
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
            <main className="snapshot-container">
                <h1 className="snapshot-title">
                    Game #{game._id} Opponent:{getOpponentUsername()} Result: <span className="result">{didUserWin(game) ? "Won" : "Lost"}</span>
                </h1>
                <div className="grid">
                    {game.final_grid?.map((row, rowIndex) => (
                        <div key={rowIndex} className="cell-container">
                            {row.map((color, cellIndex) => (
                                <div
                                    key={cellIndex}
                                    className="cell"
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
                    ))}
                </div>
                {/* <div>
                    <p>Player 1: {game.player1_id?.username}</p>
                    <p>Player 2: {getOpponentUsername()}</p>
                </div> */}
                <a href="/history" className="btn btn-secondary">Back to History</a>
            </main>
        </>
    );
};

export default HistoryDetail;
