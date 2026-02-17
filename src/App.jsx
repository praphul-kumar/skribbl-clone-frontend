import { useState, useEffect } from "react";
import io from "socket.io-client";
import Canvas from "./Canvas";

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
      <div style={{ padding: 40 }}>
        <h2>🎨 Skribble Clone</h2>

        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <br /><br />

        <button onClick={createRoom}>
          Create Room
        </button>

        <hr style={{ margin: "20px 0" }} />

        <input
          placeholder="Enter Room ID to Join"
          value={joinRoomId}
          onChange={(e) => setJoinRoomId(e.target.value)}
        />

        <br /><br />

        <button onClick={joinRoom}>
          Join Room
        </button>

        {error && (
          <p style={{ color: "red", marginTop: 20 }}>
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <p>
        Room ID: <b>{roomId}</b>
      </p>

      <Canvas
        socket={socket}
        roomId={roomId}
        username={username}
      />
    </div>
  );
}

export default App;
