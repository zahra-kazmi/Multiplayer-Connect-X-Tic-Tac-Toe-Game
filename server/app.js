import express from "express";
import cors from "cors";
import User from "./models/User.js";
import Game from "./models/Game.js";
import mongoose from "mongoose";

import http from "http";
import { Server } from "socket.io";

export const app = express();


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));




app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ status: 'false', message: 'username or password fields empty' })
    }
    try {
        const user = await User.findOne({ username: username })
        if (!user) {
            return res.status(401).json({ status: 'false', message: 'username does not exist' })
        }
        if (user.password != password) {
            return res.status(401).json({ status: 'false', message: 'incorrect password' })
        }
        return res.status(200).json({ status: 'success', message: 'login successful' })
    }
    catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.post('/signup', async (req, res) => {
    const { username, password, profile_pic_url } = req.body
    console.log(req.body)
    if (!username || !password) {
        return res.status(400).json({ status: 'false', message: 'username or password fields empty' })
    }
    try {
        const user = await User.findOne({ username: username });
        if (user) {
            return res.status(401).json({ status: 'false', message: 'username already exists' })
        }

        const newUser = new User({
            username: username,
            password: password,
            coins: 1000
        })
        if (profile_pic_url) {
            newUser.profile_picture_url = profile_pic_url;
        }
        await newUser.save()
        return res.status(200).json({ 'status': 'success', message: 'signup successful' })
    }
    catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.post('/update-profile', async (req, res) => {
    const { old_username, username, password, profile_pic_url } = req.body
    if (!old_username || !username || !password) {
        return res.status(400).json({ status: 'false', message: 'fields can not be empty' })
    }
    try {
        const currentUser = await User.findOne({ username: old_username })
        if (!currentUser) {
            return res.status(401).json({ status: 'false', message: 'user does not exist' })
        }

        if (currentUser.username != username) {
            //check if new username exists
            const existingUsername = await User.findOne({ username: username })
            if (existingUsername) {
                return res.status(401).json({ status: 'false', message: 'username already exists' })
            }
        }

        currentUser.username = username;
        currentUser.password = password;

        if (profile_pic_url) {
            currentUser.profile_picture_url = profile_pic_url;
        }
        await currentUser.save()
        return res.status(200).json({ 'status': 'success', message: 'profile updated' })
    }
    catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.get('/history/:username', async (req, res) => {
    const username = req.params.username;
    try {
        const thisUser = await User.findOne({username:username})
        const user_id = thisUser._id.toString()
        const player1_games = await Game.find({ player1_id: user_id }, { _id: 1, player2_id: 1, result: 1 }).populate('player2_id', 'username');
        const player2_games = await Game.find({ player2_id: user_id }, { _id: 1, player1_id: 1, result: 1 }).populate('player1_id', 'username');

        const allGames = [...player1_games, ...player2_games];
        if (allGames.length === 0) {
            return res.status(200).json({ status: 'success', message: 'No games found for this user' });
        }
        return res.json(allGames)
    }
    catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.get('/history/game/:game_id', async (req, res) => {
    
    const game_id = req.params.game_id;
    console.log(game_id)
    // Validate the game_id to ensure it's a valid ObjectId format
    if (!mongoose.Types.ObjectId.isValid(game_id)) {
        return res.status(400).json({ error: 'Invalid game ID format' });
    }

    try {
        const requested_game = await Game.findById(game_id)
            .populate('player1_id', 'username')
            .populate('player2_id', 'username');

            if (!requested_game) {
            console.log(requested_game)
            return res.status(404).json({ error: 'Game not found' });
        }

        return res.json(requested_game);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
});


app.get('/leaderboard', async (req, res) => {
    try {
        const allUsers = await User.find().select('username games_lost games_won games_drawn coins').sort({ coins: -1 }).limit(50);

        if (allUsers.length === 0) {
            return res.status(200).json({ status: 'success', message: 'No users found' });
        }

        return res.json(allUsers)
    }
    catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.get('/leaderboard/:username', async (req, res) => {
    const username1 = req.params.username;
    if (!username1) {
        return res.status(400).json({ status: 'false', message: 'Username is required' });
    }
    try {
        const specificUser = await User.findOne({ username: username1 }).select('username games_lost games_won games_drawn coins')

        if (!specificUser) {
            return res.status(404).json({ status: 'false', message: 'user not found' });
        }

        return res.json(specificUser)
    }
    catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.get('/:username/coins', async (req, res) => {
    const username = req.params.username;
    if (!username) {
        return res.status(400).json({ status: 'false', message: 'Username is required' });
    }
    try {
        const specificUser = await User.findOne({ username: username }).select('profile_picture_url coins')

        if (!specificUser) {
            return res.status(404).json({ status: 'false', message: 'user not found' });
        }

        return res.json({ coins: specificUser.coins, url: specificUser.profile_picture_url })
    }
    catch (err) {
        res.status(500).json({ error: err.message })
    }
})


app.post('/update-stats', async (req, res) => {
    const { username, coins, status } = req.body
    if (!username) {
        return res.status(400).json({ status: 'false', message: 'fields can not be empty' })
    }
    try {
        const currentUser = await User.findOne({ username: username })
        if (!currentUser) {
            return res.status(401).json({ status: 'false', message: 'user does not exist' })
        }

        currentUser.coins = coins;

        if (status == "You Lost") {
            currentUser.games_lost = currentUser.games_lost + 1
        }
        else if (status == "You Won") {
            currentUser.games_won = currentUser.games_won + 1
        }
        if (status == "Draw") {
            currentUser.games_drawn = currentUser.games_drawn + 1
        }
    
        await currentUser.save()
        // return res.status(200).json({ 'status': 'success', message: 'stats updated' })
        return res.status(200).json(currentUser)
    }
    catch (err) {
        res.status(500).json({ error: err.message })
    }
})
