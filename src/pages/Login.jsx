import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [typedText, setTypedText] = useState("");
  const navigate = useNavigate();

  const teamName = "TECHNOCRATS 2025";

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setTypedText(teamName.slice(0, i + 1));
      i++;
      if (i === teamName.length) clearInterval(interval);
    }, 150);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      if (email === "deva@gmail.com") navigate("/leader");
      else navigate(`/member/${email.split("@")[0]}`);
    } catch {
      setError("Invalid login");
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 animate-gradient-x">
      <div className="relative grid place-items-center w-96 h-auto p-10 rounded-3xl shadow-glow bg-white/20 backdrop-blur-xl animate-glow card">
        <h1 className="text-4xl font-bold mb-8 text-white text-center animate-typewriter glow-text">
          {typedText}
        </h1>
        <form onSubmit={handleLogin} className="flex flex-col w-full gap-4">
          {error && <p className="text-red-500 text-center">{error}</p>}
          <input
            type="email"
            placeholder="Email"
            className="p-3 rounded-xl border border-white/30 bg-white/20 text-white placeholder-white focus:ring-2 focus:ring-purple-400 transition"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="p-3 rounded-xl border border-white/30 bg-white/20 text-white placeholder-white focus:ring-2 focus:ring-purple-400 transition"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button className="p-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition-all duration-300">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
