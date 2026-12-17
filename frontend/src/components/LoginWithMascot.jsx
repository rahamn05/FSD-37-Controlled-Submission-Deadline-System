import React, { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";

const StudyBotMascot = ({ isPasswordFocused, emailLength, isSuccess }) => {
  // Calculate subtle eye tracking based on email input length
  const eyeX = Math.min(Math.max((emailLength - 12) * 0.4, -5), 5);

  return (
    <motion.div
      className="relative w-36 h-36 mx-auto mb-4 select-none"
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-xl">
        {/* Glowing Aura */}
        <circle cx="100" cy="105" r="78" fill="url(#botGlow)" opacity="0.25" />

        {/* Antenna */}
        <motion.g
          animate={{ rotate: isSuccess ? [0, -15, 15, 0] : [0, 4, -4, 0] }}
          transition={{ duration: isSuccess ? 0.5 : 3, repeat: Infinity }}
          style={{ originX: "100px", originY: "42px" }}
        >
          <line x1="100" y1="42" x2="100" y2="18" stroke="#6366F1" strokeWidth="6" strokeLinecap="round" />
          <circle cx="100" cy="14" r="8" fill={isSuccess ? "#10B981" : "#818CF8"} />
        </motion.g>

        {/* Ears / Headphones */}
        <rect x="26" y="82" width="16" height="40" rx="8" fill="#4F46E5" />
        <rect x="158" y="82" width="16" height="40" rx="8" fill="#4F46E5" />

        {/* Head Shell */}
        <rect x="38" y="42" width="124" height="112" rx="36" fill="#1E1B4B" stroke="#6366F1" strokeWidth="4" />

        {/* Face Screen */}
        <rect x="52" y="58" width="96" height="76" rx="22" fill="#0F172A" />

        {/* Eyes */}
        <motion.g
          animate={{
            x: isPasswordFocused ? 0 : eyeX,
            y: isPasswordFocused ? -4 : 2,
            scaleY: isPasswordFocused ? 0.15 : 1,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <circle cx="80" cy="92" r="9" fill="#38BDF8" />
          <circle cx="83" cy="89" r="3" fill="#FFFFFF" />
          <circle cx="120" cy="92" r="9" fill="#38BDF8" />
          <circle cx="123" cy="89" r="3" fill="#FFFFFF" />
        </motion.g>

        {/* Mouth */}
        <motion.path
          d={isSuccess ? "M 84 112 Q 100 128 116 112" : "M 88 114 Q 100 121 112 114"}
          stroke={isSuccess ? "#10B981" : "#38BDF8"}
          strokeWidth="4"
          strokeLinecap="round"
          fill="transparent"
        />

        {/* Animated Hands (Cover eyes on password focus!) */}
        <motion.g
          initial={{ y: 55, opacity: 0 }}
          animate={{
            y: isPasswordFocused ? 0 : 52,
            opacity: isPasswordFocused ? 1 : 0,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        >
          {/* Left Hand */}
          <rect x="54" y="76" width="40" height="32" rx="14" fill="#6366F1" stroke="#A5B4FC" strokeWidth="2.5" />
          {/* Right Hand */}
          <rect x="106" y="76" width="40" height="32" rx="14" fill="#6366F1" stroke="#A5B4FC" strokeWidth="2.5" />
        </motion.g>

        <defs>
          <radialGradient id="botGlow">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
      </svg>
    </motion.div>
  );
};

export default function LoginWithMascot({ onLoginSuccess }) {
  const [role, setRole] = useState("student"); // "student" | "admin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSuccess(true);
    setTimeout(() => {
      if (onLoginSuccess) onLoginSuccess(role);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl"
      >
        {/* Animated Character */}
        <StudyBotMascot
          isPasswordFocused={isPasswordFocused}
          emailLength={email.length}
          isSuccess={isSuccess}
        />

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold tracking-tight">SubmitFlow Portal</h1>
          <p className="text-slate-400 text-sm mt-1">
            {isPasswordFocused
              ? "Don't worry, I'm not looking!"
              : "Sign in to manage and submit assignments"}
          </p>
        </div>

        {/* Animated Role Switcher Pill */}
        <div className="relative grid grid-cols-2 bg-slate-950 p-1 rounded-xl mb-6 border border-slate-800">
          {["student", "admin"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setRole(tab)}
              className={`relative z-10 py-2 text-sm font-medium capitalize transition-colors ${
                role === tab ? "text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {role === tab && (
                <motion.div
                  layoutId="activeRolePill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 bg-indigo-600 rounded-lg -z-10 shadow-md"
                />
              )}
              {tab} Login
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={role === "admin" ? "admin@college.edu" : "student@college.edu"}
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none transition"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="password"
              required
              value={password}
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => setIsPasswordFocused(false)}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none transition"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition"
          >
            {isSuccess ? (
              <>
                <ShieldCheck className="w-5 h-5" /> Authenticated!
              </>
            ) : (
              <>
                Continue as {role === "admin" ? "Admin" : "Student"}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}