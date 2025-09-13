import { Socket, Server } from "socket.io";
import http from "http";
import { app } from "./app.js";
import { config } from "dotenv";
import mongoose from 'mongoose'

import User from "./models/User.js";
import Game from "./models/Game.js";
import { maxAreaOfIsland } from "./utils/maxAreaOfIsland.js";
// Manually disconnect all clients and reset state
// function manualResetServer() {
//   console.log("Manually resetting server...");

//   for (const [id, socket] of io.sockets.sockets) {
//       console.log(`Disconnecting socket: ${id}`);
//       socket.disconnect(true);
//   }

//   waitingPlayers.length = 0;
//   for (let key in gameRooms) delete gameRooms[key];

//   console.log("All sockets disconnected and state cleared.");
// }

// // Example: Call it when a specific condition is met
// setTimeout(() => {
//   manualResetServer();
// }, 5000); // Resets after 10 seconds


const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: false,
  },
});

config({
  path: "./config.env",
});

const waitingPlayers = []
const rooms = ["waiting", "in-game"];
const gameRooms = {}
const matchedUsers = new Set();

io.on("connection", (socket) => {
  console.log("A new client connected. Socket id:", socket.id);
  const activeSocketsCount = io.engine.clientsCount;
  console.log("Active Sockets: ", activeSocketsCount);

  socket.on('find_match', async (username) => {
    console.log("username is: ", username)
    

    const isAlreadyInQueue = waitingPlayers.some(player => player[1] === username);
    if (isAlreadyInQueue|| matchedUsers.has(username)) {
      console.log(`${username} is already in queue or matched`);
      return;
    }

    socket.join(rooms[0]);
    waitingPlayers.push([socket.id, username])

    if (waitingPlayers.length >= 2) {
      const [p1_socket_id, p1_username] = waitingPlayers.shift();
      const [p2_socket_id, p2_username] = waitingPlayers.shift();
      console.log("p2 username", p2_username)
      console.log("p1 username", p1_username)
      matchedUsers.add(p1_username);
      matchedUsers.add(p2_username);
      try {
        const user1 = await User.findOne({ username: p1_username })
        const user2 = await User.findOne({ username: p2_username })

        const newGame = new Game({
          player1_id: user1._id,
          player2_id: user2._id,
          player1_color: "red",
          player2_color: "blue",
          // final_grid: Array(5).fill(Array(5).fill('_')),
          final_grid: Array.from({ length: 5 }, () => Array(5).fill('gray')),
          result: "pending"
        })
        // newGame.save()
        await newGame.save(); 
        const game_id = newGame._id.toString()
        gameRooms[game_id] = [user1.username, user2.username]

        let p1_socket = io.sockets.sockets.get(p1_socket_id);
        let p2_socket = io.sockets.sockets.get(p2_socket_id);

        p1_socket.join(game_id)
        p2_socket.join(game_id)

        p1_socket.leave("waiting");
        p2_socket.leave("waiting");

        io.to(p1_socket_id).emit('start_game', { game_id: game_id, opponent: p2_username, profile_pic_url: user2.profile_picture_url, current_turn: p1_username, color2: "red", self_socket_id: p1_socket_id, opp_socket_id: p2_socket_id });
        io.to(p2_socket_id).emit('start_game', { game_id: game_id, opponent: p1_username, profile_pic_url: user1.profile_picture_url, current_turn: p1_username, color2: "blue", self_socket_id: p2_socket_id, opp_socket_id: p1_socket_id });
      }
      catch (err) {
        console.log("Error at server side", err.message)
      }
    }
  }

  );

  socket.on('cancel_match', async (username) => {
    console.log("waiting player ", waitingPlayers)
    const index = waitingPlayers.findIndex(([_, u]) => u === username);
    if (index !== -1) {
      waitingPlayers.splice(index, 1);
    }
    socket.leave("waiting")
    console.log("waiting player ", waitingPlayers)
    matchedUsers.delete(username);

  })

  socket.on('make_move', async (grid, game_id, self_socket_id, opp_socket_id, color2) => {
    //update grid in database
    const getGame = await Game.findById(game_id)
    getGame.final_grid = grid
    const player1 = await User.findById(getGame.player1_id);
  const player2 = await User.findById(getGame.player2_id);

    //check if all 25 cells full, if yes grid to both with  end game
    const redCount = grid.flat().filter(cell => cell === 'red').length;
    const blueCount = grid.flat().filter(cell => cell === 'blue').length;
    if (redCount + blueCount === 25) {

      const { maxArea, color1 } = maxAreaOfIsland(grid);
      
    let winnerUsername;
      if (color1 == "red") {
        //player1 wins
      winnerUsername = player1.username;
      getGame.winner_id = getGame.player1_id;
        
      }
      else {
        winnerUsername = player2.username;
        getGame.winner_id = getGame.player2_id;
        
      }
      getGame.result = winnerUsername; 

      await getGame.save();
      if (color2 === color1) {
        io.to(self_socket_id).emit('game_end', { grid: grid, status: 'You Won' });
        io.to(opp_socket_id).emit('game_end', { grid: grid, status: 'You Lost' });
      }
      else if (color1 == 'gray') {
        io.to(opp_socket_id).emit('game_end', { grid: grid, status: 'Draw' });
        io.to(self_socket_id).emit('game_end', { grid: grid, status: 'Draw' });
      }
      else {
        io.to(opp_socket_id).emit('game_end', { grid: grid, status: 'You Won' });
        io.to(self_socket_id).emit('game_end', { grid: grid, status: 'You Lost' });
      }
    }
    //send grid to both with current player turn 
    else {
      await getGame.save()
      io.to(self_socket_id).emit('move_made', { grid: grid, status: "Opponent Turn" });
      io.to(opp_socket_id).emit('move_made', { grid: grid, status: "Your Turn" });
    }
  })

  socket.on('forfeit', async (game_id, forfeit_socket_id, opponent_socket_id, username) => {
    try {
      const game = await Game.findById(game_id);
      const getUser = await User.findOne({username:username})
      const forfeitPlayer = game.player1_id.toString() === getUser._id.toString() ? 'player1' : 'player2';
      const winnerPlayer = forfeitPlayer === 'player1' ? 'player2' : 'player1';

      const forfeitUser = await User.findById(game[forfeitPlayer + '_id']);
      const winnerUser = await User.findById(game[winnerPlayer + '_id']);

      winnerUser.coins += 200;
      winnerUser.games_won += 1
      forfeitUser.coins -= 200;
      if (forfeitUser.coins < 0) {
        forfeitUser.coins = 0
      }
      forfeitUser.games_lost += 1
      
      // game.result = `${winnerUser.username}`;
      game.result = winnerUser.username;

      // game.result = winnerUser._id.toString(); // store ID, not name

      // console.log(result)
      game.winner_id = winnerUser._id.toString();
      await winnerUser.save();
      await forfeitUser.save();
      await game.save();

      io.to(forfeit_socket_id).emit('game_end1', { status: 'You Lost', reason: 'forfeit' });
      io.to(opponent_socket_id).emit('game_end1', { status: 'You Won', reason: 'forfeit' });
    } catch (err) {
      console.log('Error handling forfeit:', err.message);
    }
  });

  socket.on("play_again", (username, old_game_id) => {
    socket.leave(old_game_id);
    const idx = waitingPlayers.findIndex(([id, u]) => id === socket.id);
    if (idx !== -1) waitingPlayers.splice(idx, 1);
    socket.emit("ready_for_match");
  });
  

}
);


mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected!'))
  .catch(err => console.log('MongoDB error:', err));

server.listen(8000, () => {
  console.log("Server is running on port 8000");
});
