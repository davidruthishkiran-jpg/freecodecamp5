import { useState, useEffect, useRef } from "react";
import "./App.css";

export default function App() {
  const [breakLength, setBreakLength] = useState(5);
  const [sessionLength, setSessionLength] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isSession, setIsSession] = useState(true);

  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  // Format time mm:ss
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;

    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  // Break change
  const handleBreakChange = (amount) => {
    if (!isRunning) {
      setBreakLength((prev) => {
        const newVal = prev + amount;
        if (newVal >= 1 && newVal <= 60) return newVal;
        return prev;
      });
    }
  };

  // Session change
  const handleSessionChange = (amount) => {
    if (!isRunning) {
      setSessionLength((prev) => {
        const newVal = prev + amount;

        if (newVal >= 1 && newVal <= 60) {
          setTimeLeft(newVal * 60);
          return newVal;
        }

        return prev;
      });
    }
  };

  // Timer logic
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {

          // Play beep exactly at 00:00
          if (prev === 1) {
            audioRef.current.play();
          }

          // Switch session/break
          if (prev === 0) {
            if (isSession) {
              setIsSession(false);
              return breakLength * 60;
            } else {
              setIsSession(true);
              return sessionLength * 60;
            }
          }

          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, isSession, breakLength, sessionLength]);

  // Start / Stop
  const handleStartStop = () => {
    setIsRunning((prev) => !prev);
  };

  // Reset
  const handleReset = () => {
    clearInterval(intervalRef.current);

    setBreakLength(5);
    setSessionLength(25);
    setTimeLeft(25 * 60);
    setIsRunning(false);
    setIsSession(true);

    audioRef.current.pause();
    audioRef.current.currentTime = 0;
  };

  return (
    <div className="App">
      <h1>25 + 5 Clock</h1>

      <div className="length-controls">

        <div>
          <div id="break-label">Break Length</div>
          <button
            id="break-decrement"
            onClick={() => handleBreakChange(-1)}
          >
            -
          </button>

          <div id="break-length">{breakLength}</div>

          <button
            id="break-increment"
            onClick={() => handleBreakChange(1)}
          >
            +
          </button>
        </div>

        <div>
          <div id="session-label">Session Length</div>

          <button
            id="session-decrement"
            onClick={() => handleSessionChange(-1)}
          >
            -
          </button>

          <div id="session-length">{sessionLength}</div>

          <button
            id="session-increment"
            onClick={() => handleSessionChange(1)}
          >
            +
          </button>
        </div>

      </div>

      <div className="timer">

        <div id="timer-label">
          {isSession ? "Session" : "Break"}
        </div>

        <div id="time-left">
          {formatTime(timeLeft)}
        </div>

      </div>

      <div className="controls">

        <button
          id="start_stop"
          onClick={handleStartStop}
        >
          Start / Stop
        </button>

        <button
          id="reset"
          onClick={handleReset}
        >
          Reset
        </button>

      </div>

      <audio
        id="beep"
        ref={audioRef}
        preload="auto"
        src="https://cdn.freecodecamp.org/testable-projects-fcc/audio/BeepSound.wav"
      />

    </div>
  );
}