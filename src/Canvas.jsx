import { useEffect, useRef, useState } from "react";

function Canvas({ socket, roomId, username }) {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const drawing = useRef(false);

  const [isDrawer, setIsDrawer] = useState(false);
  const [wordOptions, setWordOptions] = useState([]);
  const [currentWord, setCurrentWord] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [timer, setTimer] = useState(0);
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = 800;
    canvas.height = 500;

    const ctx = canvas.getContext("2d");
    ctx.lineCap = "round";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;

    ctxRef.current = ctx;
  }, []);

  // Listen room data to determine drawer
  useEffect(() => {
    socket.on("room-data", (room) => {
      console.log("UPDATED ROOM DATA:", room);
      setIsDrawer(room.drawer === socket.id);
      setPlayers(room.players); // ✅ add this
    });

    socket.on("draw", (data) => {
      drawLine(data);
    });

    socket.on("clear-canvas", () => {
      ctxRef.current.clearRect(0, 0, 800, 500);
    });

    socket.on("chat-message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("word-options", (options) => {
      setWordOptions(options);
    });

    socket.on("word-selected", (word) => {
      setCurrentWord(word);
      setWordOptions([]);
    });

    socket.on("timer-update", (time) => {
      setTimer(time);
    });

    return () => {
      socket.off("room-data");
      socket.off("draw");
      socket.off("clear-canvas");
      socket.off("chat-message");
      socket.off("word-options");
      socket.off("word-selected");
      socket.off("timer-update");
      socket.off("timer-update");
    };
  }, []);

  const startDrawing = (e) => {
    if (!isDrawer || !currentWord) return;
    drawing.current = true;
    draw(e);
  };

  const stopDrawing = () => {
    drawing.current = false;
    ctxRef.current.beginPath();
  };

  const draw = (e) => {
    if (!drawing.current || !isDrawer) return; // 🚨 double safety

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctxRef.current.lineTo(x, y);
    ctxRef.current.stroke();
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(x, y);

    socket.emit("draw", {
      roomId,
      data: { x, y },
    });
  };

  const drawLine = ({ x, y }) => {
    ctxRef.current.lineTo(x, y);
    ctxRef.current.stroke();
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(x, y);
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;

    socket.emit("chat-message", {
      roomId,
      username,
      message: chatInput,
    });

    setChatInput("");
  };

  return (
    <div className="game-section">
      <div className="game-header">
        <div className="gh-item">
          <h3 className="hg-label">
            Room ID: <span className="hg-value">{roomId}</span>
          </h3>
        </div>
        {currentWord && (
          <div className="gh-item">
            <h3 className="hg-label">
              Word: <span className="hg-value">{currentWord}</span>
            </h3>
          </div>
        )}
        <div className="gh-item">
          <h3 className="hg-label">
            Timer: <span className="hg-value">{timer}</span>
          </h3>
        </div>
      </div>

      {/* Canvas Section */}
      <div className="game-board">
        {isDrawer && wordOptions.length > 0 && (
          <div className="word-overlay">
            <h3 className="word-title">Choose a Word</h3>
            <div className="word-group">
              {wordOptions.map((word, index) => (
                <button
                  key={index}
                  onClick={() =>
                    socket.emit("select-word", {
                      roomId,
                      word,
                    })
                  }
                  className="word-btn"
                  style={{ marginInline: 20 }}
                >
                  {word}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="score-section">
          <h3 className="title">🏆 Scoreboard</h3>
          <div className="players-list">
            {players.map((player) => (
              <div key={player.socketId} className="player-item">
                <span className="player-name">{player.username}</span>
                <span className="player-points">{player.score}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="canvas-section">
          <h3 className="title">
            {isDrawer ? "🎨 You are the Drawer" : "👀 You are Guessing"}
          </h3>
          <canvas
            ref={canvasRef}
            style={{
              cursor: isDrawer && currentWord ? "crosshair" : "not-allowed",
              opacity: isDrawer ? 1 : 0.7,
            }}
            className="canvas"
            onMouseDown={startDrawing}
            onMouseUp={stopDrawing}
            onMouseMove={draw}
          />

          {isDrawer && (
            <button onClick={() => socket.emit("clear-canvas", roomId)}>
              Clear
            </button>
          )}
        </div>

        {/* Chat Section */}
        <div className="chat-section">
          <h3 className="title">💬 Chat</h3>

          <div className="chat-wrapper">
            {messages.map((msg, index) => (
              <div key={index} className="chat-item">
                <span>{msg.username}:</span> {msg.message}
              </div>
            ))}
          </div>

          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Type message..."
            style={{ width: "70%" }}
          />

          <button onClick={sendMessage}>Send</button>
        </div>
      </div>
    </div>
  );
}

export default Canvas;
