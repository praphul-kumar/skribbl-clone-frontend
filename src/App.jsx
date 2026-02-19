import { useState, useEffect } from "react";
import io from "socket.io-client";
import Canvas from "./Canvas";
import logo from "./assets/imgs/logo.gif";

const socket = io("http://192.168.100.148:5000");

function App() {
  const [roomId, setRoomId] = useState("");
  const [joinRoomId, setJoinRoomId] = useState("");
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    socket.on("error-message", (msg) => {
      setError(msg);
    });

    socket.on("room-created", (newRoomId) => {
      setRoomId(newRoomId);
      setJoined(true);
      setError("");
    });

    socket.on("room-data", () => {
      setJoined(true);
    });

    return () => {
      socket.off("error-message");
      socket.off("room-created");
      socket.off("room-data");
    };
  }, []);

  const createRoom = () => {
    if (!username) {
      setError("Username required");
      return;
    }

    socket.emit("create-room", { username });
  };

  const joinRoom = () => {
    if (!username || !joinRoomId) {
      setError("Username and Room ID required");
      return;
    }

    socket.emit("join-room", {
      roomId: joinRoomId,
      username,
    });

    setRoomId(joinRoomId);
  };

  if (!joined) {
    return (
      <div className="home-section">
        <img src={logo} alt="Skribbl" className="app-logo" />

        <div className="game-creator">
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <button onClick={createRoom} className="btn create-btn">Create Room</button>

          <input
            placeholder="Enter Room ID to Join"
            value={joinRoomId}
            onChange={(e) => setJoinRoomId(e.target.value)}
          />

          <button onClick={joinRoom} className="btn join-btn">Join Room</button>
        </div>

        {error && <p style={{ color: "red", marginTop: 20 }}>{error}</p>}
      </div>
    );
  }

  return (
    <Canvas socket={socket} roomId={roomId} username={username} />
  );
}

export default App;
