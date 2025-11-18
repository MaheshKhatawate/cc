import os from 'os';
import pty from 'node-pty';

// Store active terminal sessions
const terminals = new Map();

export function setupTerminalHandler(io) {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('start-terminal', ({ sessionId }) => {
      try {
        // Check if terminal already exists for this session
        if (terminals.has(sessionId)) {
          console.log('Terminal already exists for session:', sessionId);
          return;
        }

        // Determine shell based on OS
        const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';
        
        // Spawn a new terminal process
        const term = pty.spawn(shell, [], {
          name: 'xterm-color',
          cols: 80,
          rows: 24,
          cwd: process.env.HOME || process.env.USERPROFILE || '/tmp',
          env: process.env,
        });

        // Store terminal instance
        terminals.set(sessionId, { term, socketId: socket.id });

        console.log(`Terminal spawned for session ${sessionId}`);

        // Send terminal output to client
        term.onData((data) => {
          socket.emit('terminal-output', data);
        });

        // Handle terminal exit
        term.onExit(() => {
          console.log(`Terminal exited for session ${sessionId}`);
          terminals.delete(sessionId);
          socket.emit('terminal-closed');
        });

      } catch (error) {
        console.error('Error starting terminal:', error);
        socket.emit('terminal-error', { message: 'Failed to start terminal' });
      }
    });

    socket.on('terminal-input', ({ sessionId, data }) => {
      const terminalSession = terminals.get(sessionId);
      if (terminalSession && terminalSession.term) {
        terminalSession.term.write(data);
      }
    });

    socket.on('terminal-resize', ({ sessionId, cols, rows }) => {
      const terminalSession = terminals.get(sessionId);
      if (terminalSession && terminalSession.term) {
        terminalSession.term.resize(cols, rows);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      // Clean up terminals for this socket
      for (const [sessionId, terminalSession] of terminals.entries()) {
        if (terminalSession.socketId === socket.id) {
          terminalSession.term.kill();
          terminals.delete(sessionId);
          console.log(`Cleaned up terminal for session ${sessionId}`);
        }
      }
    });
  });
}

// Function to close a terminal session (can be called when rental ends)
export function closeTerminalSession(sessionId) {
  const terminalSession = terminals.get(sessionId);
  if (terminalSession) {
    terminalSession.term.kill();
    terminals.delete(sessionId);
    console.log(`Terminal session ${sessionId} closed`);
    return true;
  }
  return false;
}
