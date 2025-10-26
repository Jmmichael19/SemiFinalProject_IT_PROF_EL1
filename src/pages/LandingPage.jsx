

import React from "react";
import { Link } from "react-router";
import supabase from "../lib/supabase";

export default function Landing() {
  return (
    <div className="min-h-screen bg-linear-to-br from-violet-600 via-purple-600 to-indigo-700 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-pink-500/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '0.5s'}}></div>
      </div>

      <nav className="w-full max-w-6xl flex justify-between items-center mb-12 bg-white/10 backdrop-blur-xl rounded-full shadow-2xl px-10 py-5 border border-white/20 relative z-10 hover:bg-white/15 transition-all duration-300">
        <h1 className="text-2xl font-bold text-white drop-shadow-lg">
        COLLEGE OF COMPUTER STUDIES (CCS)
        </h1>
        <div className="flex gap-8">
          <Link
            to="/students"
            className="text-white hover:text-pink-300 font-semibold transition-all duration-300 hover:scale-110 hover:drop-shadow-lg"
          >
          Students
          </Link>
          <Link
            to="/subjects"
            className="text-white hover:text-pink-300 font-semibold transition-all duration-300 hover:scale-110 hover:drop-shadow-lg"
          >
          Subjects
          </Link>
          <Link
            to="/grades"
            className="text-white hover:text-pink-300 font-semibold transition-all duration-300 hover:scale-110 hover:drop-shadow-lg"
          >
          Grades
          </Link>
        </div>
      </nav>

      <div className="bg-white/10 backdrop-blur-2xl p-12 rounded-3xl shadow-2xl max-w-4xl text-center border border-white/20 relative z-10 hover:bg-white/15 transition-all duration-500 hover:scale-105">
        <div className="relative inline-block mb-8">
          <img
            src="/profile.jpg"
            alt="Profile"
            className="w-48 h-48 mx-auto rounded-full shadow-2xl border-8 border-white/30 object-cover hover:scale-110 transition-transform duration-500 hover:rotate-6"
          />
          <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-linear-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-2xl shadow-xl animate-bounce">
            ✨
          </div>
        </div>
        
        <h2 className="text-4xl font-bold text-white mb-6 drop-shadow-lg">
          John Michael N. Pugales
        </h2>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 border border-white/20">
          <p className="text-white leading-relaxed text-justify text-lg drop-shadow-md">
            A BSIT Student in St. Peters College in Iligan City, I am now a 3rd year student and since my 1st year journey
            in college, I have been passionate and even though I am struggling in my course I didn't give up because it is
            my passion, at first I wanted to shift to another course because I am struggling on it but I realize that since I already
            started it, let it be finished.
          </p>
        </div>

        <div className="mt-8 flex justify-center gap-4">
          <div className="bg-linear-to-r from-pink-500 to-rose-500 px-6 py-3 rounded-full text-white font-bold shadow-xl hover:scale-110 transition-transform duration-300">
          3rd Year BSIT
          </div>
          <div className="bg-linear-to-r from-blue-500 to-cyan-500 px-6 py-3 rounded-full text-white font-bold shadow-xl hover:scale-110 transition-transform duration-300">
          Passionate Coder
          </div>
        </div>
      </div>

      <footer className="mt-12 text-white/80 text-sm backdrop-blur-sm bg-white/5 px-6 py-3 rounded-full relative z-10">
        © {new Date().getFullYear()} John Michael N. Pugales | BSIT Student
      </footer>
    </div>
  );
}