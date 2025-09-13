import mongoose from "mongoose";
const { Schema } = mongoose;

const gameSchema = new mongoose.Schema({
    player1_id: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    player2_id: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    player1_color: {
        type: String,
        required: true,
    },
    player2_color: {
        type: String,
        required: true,
    },
    final_grid: {
        type: [[String]],
        required: true,
    },
    result: {
        type: String,
        required: true,
    },
    winner_id: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
}, { 
    timestamps: true 
})

const Game = mongoose.model('Game', gameSchema);
export default Game;