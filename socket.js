
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

let io;

const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST", "PATCH"]
        }
    });

    // Verify user before connecting
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            socket.user = decoded;
            next();

        } catch (error) {
            next(new Error("Invalid token"));
        }
    });

    io.on("connection", (socket) => {
        console.log("User connected:", socket.user.id);

        // Each user joins their own room
        socket.join(socket.user.id);

        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.user.id);
        });
    });

    return io;
};

const getIO = () => io;

module.exports = { initSocket, getIO };
