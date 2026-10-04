import { useEffect, useState } from "react";
import "../styles/animation.css";

const symbols = ["♪", "♫", "♩", "♬", "♭"];

export default function Animation() {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const makeParticle = () => {
      const particle = {
        id: Date.now() + Math.random(),
        symbol: symbols[Math.floor(Math.random() * symbols.length)],
        size: 8 + Math.random() * 12,
        duration: 4 + Math.random() * 3,
        moveX: 60 + Math.random() * 400,
        moveY: 30 + Math.random() * 100,
        rotation: -20 + Math.random() * 40,
      };

      setParticles((current) => [...current, particle]);

      setTimeout(() => {
        setParticles((current) =>
          current.filter((item) => item.id !== particle.id)
        );
      }, particle.duration * 2000);
    };

    const interval = setInterval(makeParticle, 400 + Math.random() * 300);

    return () => clearInterval(interval);   // clears the particles regularly
  }, []);

  return (
    <div className="animation">
      <div className="source">♫</div>

      <div className="particles">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className="particle"
            style={{
              "--size": `${particle.size}px`,
              "--duration": `${particle.duration}s`,
              "--move-x": `${particle.moveX}px`,
              "--move-y": `${particle.moveY}px`,
              "--rotation": `${particle.rotation}deg`,
            }}
          >
            {particle.symbol}
          </span>
        ))}
      </div>
    </div>
  );
}