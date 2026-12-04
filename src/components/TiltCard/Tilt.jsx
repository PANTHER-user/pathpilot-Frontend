import { useRef } from "react";
import "./Tilt.css";

// A card that leans toward the mouse
const TiltCard = ({ children }) => {
  const ref = useRef(null);

  const handleMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(700px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) translateY(-4px)`;
  };

  const reset = () => {
    ref.current.style.transform = "";
  };

  return (
    <div
      ref={ref}
      className="tilt"
      onMouseMove={handleMove}
      onMouseLeave={reset}
    >
      {children}
    </div>
  );
};

export default TiltCard;
