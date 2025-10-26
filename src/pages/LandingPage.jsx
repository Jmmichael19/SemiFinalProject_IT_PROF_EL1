import React, { useState } from "react";
import { Link } from "react-router";

export default function Landing() {
  const [activeYear, setActiveYear] = useState(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-pink-500/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '0.5s'}}></div>
      </div>

      <nav className="w-full max-w-6xl flex justify-between items-center mb-12 bg-white/10 backdrop-blur-xl rounded-full shadow-2xl px-10 py-5 border border-white/20 relative z-10 hover:bg-white/15 transition-all duration-300">
        <h1 className="text-2xl font-bold text-green-500 drop-shadow-lg">
        COLLEGE OF COMPUTER STUDIES (CCS)
        </h1>
        <div className="flex gap-8">
          <a
            href="/students"
            className="text-white hover:text-pink-300 font-semibold transition-all duration-300 hover:scale-110 hover:drop-shadow-lg"
          >
          Students
          </a>
          <a
            href="/subjects"
            className="text-white hover:text-pink-300 font-semibold transition-all duration-300 hover:scale-110 hover:drop-shadow-lg"
          >
          Subjects
          </a>
          <a
            href="/grades"
            className="text-white hover:text-pink-300 font-semibold transition-all duration-300 hover:scale-110 hover:drop-shadow-lg"
          >
          Grades
          </a>
        </div>
      </nav>

      <div className="bg-white/10 backdrop-blur-2xl p-12 rounded-3xl shadow-2xl max-w-4xl text-center border border-white/20 relative z-10 hover:bg-white/15 transition-all duration-500 hover:scale-105">
        <div className="relative inline-block mb-8">
          <div className="w-48 h-48 mx-auto rounded-full shadow-2xl border-8 border-white/30 bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-6xl hover:scale-110 transition-transform duration-500 hover:rotate-6">
             <img src="/profile.jpg" alt="Profile" className="w-full h-full object-cover rounded-full" />
          </div>
          <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-2xl shadow-xl animate-bounce">
            ✨
          </div>
        </div>
        
        <h2 className="text-4xl font-bold text-white mb-6 drop-shadow-lg">
          John Michael N. Pugales
        </h2>

        {/* Journey Timeline */}
        <div className="space-y-4">
          {/* 1st Year */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden hover:bg-white/15 transition-all duration-300">
            <button
              onClick={() => setActiveYear(activeYear === 1 ? null : 1)}
              className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-white/5 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  1
                </div>
                <h4 className="text-2xl font-bold text-white drop-shadow-md">1st Year Journey</h4>
              </div>
              <div className={`text-white text-2xl transition-transform duration-300 ${activeYear === 1 ? 'rotate-180' : ''}`}>
                ▼
              </div>
            </button>
            {activeYear === 1 && (
              <div className="px-8 pb-6 text-white">
                <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <p className="text-lg leading-relaxed">
                    The beginning of my journey was filled with excitement and challenges. Learning the fundamentals of programming, 
                    understanding basic algorithms, and adapting to college life. Despite the initial struggles with coding syntax
                    and debugging, I discovered my passion for technology and problem-solving but then I struggled with it to the point
                    of thinking of shifting courses. Realizing that perseverance is key, I pushed through and embraced the learning curve.
                    Since I already started, I am determined to finish what I started.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="bg-green-500/30 px-4 py-2 rounded-full text-sm font-semibold">Introduction to Programming</span>
                    <span className="bg-green-500/30 px-4 py-2 rounded-full text-sm font-semibold">Web Fundamentals</span>
                    <span className="bg-green-500/30 px-4 py-2 rounded-full text-sm font-semibold">Basic Algorithms</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 2nd Year */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden hover:bg-white/15 transition-all duration-300">
            <button
              onClick={() => setActiveYear(activeYear === 2 ? null : 2)}
              className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-white/5 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  2
                </div>
                <h4 className="text-2xl font-bold text-white drop-shadow-md">2nd Year Journey</h4>
              </div>
              <div className={`text-white text-2xl transition-transform duration-300 ${activeYear === 2 ? 'rotate-180' : ''}`}>
                ▼
              </div>
            </button>
            {activeYear === 2 && (
              <div className="px-8 pb-6 text-white">
                <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <p className="text-lg leading-relaxed">
                    Building on the foundations, I dove deeper into advanced concepts. Object-oriented programming became clearer, 
                    and I started building more complex projects. This year taught me persistence - debugging late into the night 
                    and celebrating when code finally worked. I considered shifting courses but realized my growing competence.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="bg-blue-500/30 px-4 py-2 rounded-full text-sm font-semibold">OOP & Data Structures</span>
                    <span className="bg-blue-500/30 px-4 py-2 rounded-full text-sm font-semibold">Full-Stack Development</span>
                    <span className="bg-blue-500/30 px-4 py-2 rounded-full text-sm font-semibold">System Analysis</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3rd Year */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden hover:bg-white/15 transition-all duration-300">
            <button
              onClick={() => setActiveYear(activeYear === 3 ? null : 3)}
              className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-white/5 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  3
                </div>
                <h4 className="text-2xl font-bold text-white drop-shadow-md">3rd Year Journey</h4>
              </div>
              <div className={`text-white text-2xl transition-transform duration-300 ${activeYear === 3 ? 'rotate-180' : ''}`}>
                ▼
              </div>
            </button>
            {activeYear === 3 && (
              <div className="px-8 pb-6 text-white">
                <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <p className="text-lg leading-relaxed">
                    Now in my third year, I've found my stride. Working on real-world applications, integrating databases 
                    with modern frameworks, and understanding software architecture. The struggles of the past have shaped 
                    my resilience. I'm committed to finishing what I started, embracing every challenge as an opportunity to grow.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="bg-purple-500/30 px-4 py-2 rounded-full text-sm font-semibold">Advanced Web Dev</span>
                    <span className="bg-purple-500/30 px-4 py-2 rounded-full text-sm font-semibold">React & Modern Frameworks</span>
                    <span className="bg-purple-500/30 px-4 py-2 rounded-full text-sm font-semibold">Capstone Projects</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-4">
          <div className="bg-gradient-to-r from-pink-500 to-rose-500 px-6 py-3 rounded-full text-white font-bold shadow-xl hover:scale-110 transition-transform duration-300">
          3rd Year BSIT student
          </div>
          <div className="bg-gradient-to-r from-green-400 to-emerald-500 px-6 py-3 rounded-full text-white font-bold shadow-xl hover:scale-110 transition-transform duration-300">
          Student AI Website
          </div>
        </div>
      </div>

      <footer className="mt-12 text-white/80 text-sm backdrop-blur-sm bg-white/5 px-6 py-3 rounded-full relative z-10">
        © {new Date().getFullYear()} John Michael N. Pugales | BSIT Student
      </footer>
    </div>
  );
}

