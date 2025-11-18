import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import resourceRoutes from './routes/resources.js';
import rentRoutes from './routes/rent.js';
import userRoutes from './routes/user.js';
import { setupTerminalHandler } from './terminal/terminalHandler.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('CloudMarket API running'));
app.use('/api/auth', authRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/rent', rentRoutes);
app.use('/api/user', userRoutes);

// Setup terminal handler
setupTerminalHandler(io);

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI).then(() => {
  httpServer.listen(PORT, () => console.log(`Server listening on ${PORT}`));
});
