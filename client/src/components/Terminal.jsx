import { useEffect, useRef } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

export default function Terminal({ socket, sessionId }) {
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);
  const fitAddonRef = useRef(null);

  useEffect(() => {
    if (!terminalRef.current || !socket || !sessionId) return;

    // Initialize xterm
    const term = new XTerm({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Menlo, Monaco, "Courier New", monospace',
      theme: {
        background: '#1e293b',
        foreground: '#e2e8f0',
        cursor: '#60a5fa',
      },
      rows: 24,
      cols: 80,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    // Request terminal session from server
    socket.emit('start-terminal', { sessionId });

    // Handle terminal output from server
    socket.on('terminal-output', (data) => {
      term.write(data);
    });

    // Send terminal input to server
    term.onData((data) => {
      socket.emit('terminal-input', { sessionId, data });
    });

    // Handle terminal close
    socket.on('terminal-closed', () => {
      term.writeln('\r\n\x1b[31mTerminal session ended.\x1b[0m');
      term.options.disableStdin = true;
    });

    // Handle window resize
    const handleResize = () => {
      fitAddon.fit();
      socket.emit('terminal-resize', {
        sessionId,
        cols: term.cols,
        rows: term.rows,
      });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      socket.off('terminal-output');
      socket.off('terminal-closed');
      term.dispose();
    };
  }, [socket, sessionId]);

  return (
    <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
      <div className="mb-2 text-xs text-slate-400 font-mono text-left">Ubuntu Terminal Session</div>
      <div 
        ref={terminalRef} 
        className="rounded overflow-hidden text-left"
        style={{ height: '400px', textAlign: 'left' }}
      />
    </div>
  );
}
