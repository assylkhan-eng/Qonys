import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Intro() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem("intro_seen", "1");
      navigate("/");
    }, 3200);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="w-screen h-screen bg-dark flex items-center justify-center overflow-hidden">
      <div className="relative w-full h-full">
        {/* Гора */}
        <svg
          className="absolute bottom-0 w-full"
          viewBox="0 0 1200 400"
          preserveAspectRatio="none"
        >
          <path
            d="M0,350 C300,200 600,300 900,150 1100,50 1200,80 1200,80 L1200,400 L0,400 Z"
            fill="#EFE9E7"
            opacity="0.25"
          />
        </svg>

        {/* Пингвин */}
        <div className="absolute bottom-20 left-10 animate-penguin text-6xl">
          🐧
        </div>

        {/* Текст */}
        <div className="absolute top-10 w-full text-center text-bg">
          <div className="text-3xl font-extrabold">
            <span className="text-primary">Qonys</span>Cleaning
          </div>
          <div className="opacity-70 mt-1">Every corner counts</div>
        </div>
      </div>
    </div>
  );
}