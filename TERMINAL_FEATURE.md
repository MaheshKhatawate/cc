# Terminal Rental Feature

## Overview
Users can now rent resources and access an interactive Ubuntu terminal where they can execute commands like `ls`, `pwd`, `cd`, etc.

## Features
- **Real-time Terminal**: Interactive terminal using xterm.js
- **WebSocket Connection**: Real-time bidirectional communication via Socket.IO
- **Session Management**: Terminal sessions tied to rental sessions
- **Time-based Billing**: Charges calculated based on session duration
- **Auto-cleanup**: Terminal processes are cleaned up when sessions end

## How It Works

### User Flow
1. User browses available resources
2. User clicks "Rent" on a resource
3. User starts a rental session
4. An interactive Ubuntu terminal appears
5. User can execute commands (ls, pwd, cd, mkdir, etc.)
6. Timer tracks the session duration
7. User ends the session
8. Cost is calculated and deducted from wallet

### Technical Implementation

#### Frontend (Client)
- **Terminal Component** (`client/src/components/Terminal.jsx`):
  - Uses `@xterm/xterm` for terminal rendering
  - Uses `@xterm/addon-fit` for responsive terminal sizing
  - Connects to backend via Socket.IO
  - Handles terminal I/O

- **RentResourcePage** updated to:
  - Initialize Socket.IO connection when session starts
  - Render Terminal component
  - Manage session lifecycle

#### Backend (Server)
- **Terminal Handler** (`server/src/terminal/terminalHandler.js`):
  - Spawns pseudo-terminal using `node-pty`
  - Manages multiple terminal sessions
  - Handles terminal I/O via WebSocket
  - Cleans up processes on disconnect

- **Server Setup**:
  - Socket.IO integrated with Express
  - WebSocket endpoints for terminal communication
  - CORS configured for client origin

### Socket Events

#### Client → Server
- `start-terminal`: Request new terminal session
- `terminal-input`: Send user input to terminal
- `terminal-resize`: Update terminal dimensions

#### Server → Client
- `terminal-output`: Send terminal output to client
- `terminal-closed`: Notify terminal session ended
- `terminal-error`: Report terminal errors

## Running the Application

### Prerequisites
- Node.js installed
- MongoDB running
- Terminal must be run on Unix-like systems (Linux/macOS) for full functionality

### Start Server
```bash
cd server
npm install
npm run dev
```

### Start Client
```bash
cd client
npm install
npm run dev
```

## Environment Variables

### Server
Create `.env` in server directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
```

### Client
Create `.env` in client directory:
```env
VITE_API_URL=http://localhost:5000
```

## Security Considerations
⚠️ **Important**: This is a demonstration project. In production:
- Implement proper authentication for WebSocket connections
- Use containerization (Docker) to isolate terminal sessions
- Limit available commands for security
- Implement rate limiting
- Add session timeouts
- Validate all user input
- Use secure WebSocket connections (WSS)

## Commands You Can Try
Once the terminal is running, try:
```bash
ls          # List files
pwd         # Print working directory
cd /tmp     # Change directory
mkdir test  # Create directory
echo "Hello from CloudMarket!"
whoami      # Show current user
date        # Show current date/time
```

## Troubleshooting

### Terminal not appearing
- Check browser console for errors
- Verify Socket.IO connection is established
- Check server logs for terminal spawn errors

### Commands not working
- Ensure server has proper permissions
- Check if running on compatible OS (Linux/macOS)
- On Windows, PowerShell commands will be available instead

### Session costs too high
- Adjust `pricePerMinute` when listing resources
- Add more funds to wallet before renting
