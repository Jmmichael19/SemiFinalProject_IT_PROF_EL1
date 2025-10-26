import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import { PDFViewer } from "@react-pdf/renderer";
import StudentReport from "../pdfTemplates/StudentReportDcument";
import supabase from "../lib/supabase";

// ✅ Toast Notification (same as StudentsPage)
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 1000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bg =
    type === "success"
      ? "bg-gradient-to-r from-green-500 to-emerald-500"
      : type === "error"
      ? "bg-gradient-to-r from-red-500 to-rose-500"
      : "bg-gradient-to-r from-blue-500 to-cyan-500";

  return (
    <div
      className={`${bg} fixed top-6 right-6 text-white px-6 py-4 rounded-2xl shadow-2xl z-50 flex items-center gap-3 backdrop-blur-xl border border-white/20`}
      style={{ animation: "slideIn 0.35s ease-out" }}
    >
      <span className="text-2xl">
        {type === "success" ? "✅" : type === "error" ? "❌" : "ℹ️"}
      </span>
      <span className="font-semibold">{message}</span>
    </div>
  );
};

export default function GradesPage() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [grades, setGrades] = useState([]);
  const [aiReport, setAiReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "info") => {
    setToast({ message, type });
  };

  // ✅ Fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [{ data: studentsData }, { data: subjectsData }, { data: gradesData }] =
        await Promise.all([
          supabase.from("students").select("*"),
          supabase.from("subjects").select("*"),
          supabase.from("grades").select("*"),
        ]);
      if (studentsData) setStudents(studentsData);
      if (subjectsData) setSubjects(subjectsData);
      if (gradesData) setGrades(gradesData);
      setLoading(false);
    };
    fetchData();
  }, []);

  const calculateAverage = (grade) => {
    const prelim = Number(grade.prelim || 0);
    const midterm = Number(grade.midterm || 0);
    const semifinal = Number(grade.semifinal || 0);
    const final = Number(grade.final || 0);
    const valid = [prelim, midterm, semifinal, final].filter((v) => v > 0);
    if (valid.length === 0) return "";
    return (valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(2);
  };

  const handleGradeChange = (studentId, field, value) => {
    setGrades((prev) => {
      const updated = [...prev];
      const idx = updated.findIndex(
        (g) => g.student_id === studentId && g.subject_id === selectedSubject
      );
      if (idx !== -1) updated[idx] = { ...updated[idx], [field]: value };
      else
        updated.push({
          student_id: studentId,
          subject_id: selectedSubject,
          prelim: field === "prelim" ? value : "",
          midterm: field === "midterm" ? value : "",
          semifinal: field === "semifinal" ? value : "",
          final: field === "final" ? value : "",
        });
      return updated;
    });
  };

  const handleSaveGrades = async () => {
    if (!selectedSubject) return showToast("Please select a subject first!", "error");
    const subjectGrades = grades.filter((g) => g.subject_id === selectedSubject);
    if (subjectGrades.length === 0) return showToast("No grades to save!", "error");

    setLoading(true);
    try {
      for (const g of subjectGrades) {
        const gradeData = {
          student_id: g.student_id,
          subject_id: g.subject_id,
          prelim: g.prelim ? Number(g.prelim) : null,
          midterm: g.midterm ? Number(g.midterm) : null,
          semifinal: g.semifinal ? Number(g.semifinal) : null,
          final: g.final ? Number(g.final) : null,
        };

        const { data: existing } = await supabase
          .from("grades")
          .select("id")
          .eq("student_id", g.student_id)
          .eq("subject_id", g.subject_id)
          .maybeSingle();

        if (existing)
          await supabase.from("grades").update(gradeData).eq("id", existing.id);
        else await supabase.from("grades").insert([gradeData]);
      }
      showToast("Grades saved successfully!", "success");
      const { data: refreshed } = await supabase.from("grades").select("*");
      setGrades(refreshed || []);
    } catch (err) {
      showToast("Error saving grades!", "error");
    } finally {
      setLoading(false);
    }
  };

  // ✅ UPDATED AI Summary Generator with Loading
  const generateAiAnalysis = () => {
    if (!selectedSubject) return showToast("Please select a subject first!", "error");

    const subjectGrades = grades.filter((g) => g.subject_id === selectedSubject);
    if (subjectGrades.length === 0) return showToast("No grades found!", "error");

    // Show loading state
    setGeneratingPdf(true);
    setAiReport("");

    // Simulate processing time for better UX
    setTimeout(() => {
      const findName = (id) => {
        const s = students.find((st) => st.id === id);
        return s ? `${s.first_name} ${s.last_name}` : "Unknown";
      };

      const processed = subjectGrades.map((g) => ({
        ...g,
        avg: Number(calculateAverage(g)) || 0,
        name: findName(g.student_id),
      }));

      const passed = processed.filter((s) => s.avg > 0 && s.avg <= 3.0);
      const failed = processed.filter((s) => s.avg > 3.0);

      let report = `AI Summary for ${subject?.subject_name || "this subject"}:\n\n`;

      if (passed.length > 0) {
        const names = passed.map((s) => s.name).join(", ");
        report += `Congratulations to the following students for successfully passing the subject: ${names}. `;
        report += `Your hard work and dedication truly paid off. Keep striving for excellence and continue to aim higher in your academic journey!\n\n`;
      } else {
        report += `No students have passed this subject yet. Keep pushing forward, and success will surely come with perseverance.\n\n`;
      }

      if (failed.length > 0) {
        const names = failed.map((s) => s.name).join(", ");
        report += `The following students did not pass the subject: ${names}. `;
        report += `Remember, failure is not the end — it's a chance to learn, grow, and improve. Keep your head high, and don't give up. Success is built on persistence and effort.\n\n`;
        report += `"Every failure is a step closer to success — keep moving forward."\n`;
      } else {
        report += `No failed students in this subject. Great job to everyone for maintaining strong performance!\n`;
      }

      // Detailed breakdown (for PDF)
      report += `\nDetailed Breakdown:\n`;
      report += `Passed Students (${passed.length}):\n`;
      report += passed.length
        ? passed.map((s) => `• ${s.name} (${s.avg})`).join("\n")
        : "• None";
      report += `\n\nFailed Students (${failed.length}):\n`;
      report += failed.length
        ? failed.map((s) => `• ${s.name} (${s.avg})`).join("\n")
        : "• None";

      setAiReport(report);
      setGeneratingPdf(false);
      showToast("AI Summary generated successfully!", "success");
    }, 1500); // 1.5 second delay for loading effect
  };

  const subject = subjects.find((s) => s.id === selectedSubject);
  const pdfGrades = students.map((student) => {
    const g =
      grades.find(
        (gr) => gr.student_id === student.id && gr.subject_id === selectedSubject
      ) || {};
    return {
      student_number: student.student_number,
      name: `${student.first_name} ${student.last_name}`,
      prelim: g.prelim || "N/A",
      midterm: g.midterm || "N/A",
      semifinal: g.semifinal || "N/A",
      final: g.final || "N/A",
      average: calculateAverage(g),
    };
  });

  const passedStudents = pdfGrades.filter((s) => s.average && Number(s.average) <= 3);
  const failedStudents = pdfGrades.filter((s) => s.average && Number(s.average) > 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
      </div>

      {/* Navbar */}
      <nav className="w-full max-w-6xl flex justify-between items-center mb-10 bg-white/10 backdrop-blur-xl rounded-full shadow-2xl px-10 py-5 border border-white/20 relative z-10 hover:bg-white/15 transition-all">
        <h1 className="text-2xl font-bold text-white drop-shadow-lg">Grades Management</h1>
        <div className="flex gap-6">
          <Link to="/" className="text-white hover:text-pink-300 font-semibold transition-all hover:scale-110">
            Home
          </Link>
          <Link to="/students" className="text-white hover:text-pink-300 font-semibold transition-all hover:scale-110">
            Students
          </Link>
          <Link to="/subjects" className="text-white hover:text-pink-300 font-semibold transition-all hover:scale-110">
            Subjects
          </Link>
        </div>
      </nav>

      {/* Main Card */}
      <div className="bg-white/10 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl w-full max-w-6xl border border-white/20 relative z-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-4xl font-bold text-white drop-shadow-lg">Grades</h2>
        </div>

        <div className="mb-8">
          <label className="font-bold text-white text-lg mr-4 drop-shadow-lg">Select Subject:</label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="border-2 border-white/30 bg-white/20 backdrop-blur-sm text-white rounded-xl px-4 py-3 font-semibold focus:ring-4 focus:ring-indigo-400 outline-none transition-all"
          >
            <option value="">-- Choose Subject --</option>
            {subjects.map((subj) => (
              <option key={subj.id} value={subj.id} className="text-gray-800">
                {subj.subject_code} - {subj.subject_name}
              </option>
            ))}
          </select>
        </div>

        {selectedSubject && (
          <>
            <div className="overflow-x-auto bg-white/5 rounded-2xl p-6 backdrop-blur-sm">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                    <th className="py-4 px-6 rounded-l-xl">Student No.</th>
                    <th className="py-4 px-6">Name</th>
                    <th className="py-4 px-6 text-center">Prelim</th>
                    <th className="py-4 px-6 text-center">Midterm</th>
                    <th className="py-4 px-6 text-center">Semifinal</th>
                    <th className="py-4 px-6 text-center">Final</th>
                    <th className="py-4 px-6 text-center rounded-r-xl">Average</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => {
                    const g =
                      grades.find(
                        (gr) => gr.student_id === student.id && gr.subject_id === selectedSubject
                      ) || {};
                    const avg = calculateAverage(g);
                    return (
                      <tr key={student.id} className="hover:bg-white/10 border-t border-white/10 transition-all">
                        <td className="py-4 px-6 text-white">{student.student_number}</td>
                        <td className="py-4 px-6 text-white">
                          {student.first_name} {student.last_name}
                        </td>
                        {["prelim", "midterm", "semifinal", "final"].map((term) => (
                          <td key={term} className="py-4 px-6 text-center">
                            <input
                              type="number"
                              min="1"
                              max="5"
                              step="0.01"
                              value={g[term] ?? ""}
                              onChange={(e) => handleGradeChange(student.id, term, e.target.value)}
                              className="w-20 border-2 border-gray-300 bg-white/20 text-white rounded-xl text-center font-semibold focus:ring-4 focus:ring-indigo-400 outline-none transition-all"
                            />
                          </td>
                        ))}
                        <td className="py-4 px-6 text-center font-bold text-white text-lg">
                          {avg}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-center gap-6 mt-8">
              <button
                onClick={handleSaveGrades}
                disabled={loading}
                className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-bold px-8 py-3 rounded-full shadow-2xl transition-all hover:scale-110 hover:rotate-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Saving..." : "Save Grades"}
              </button>
              <button
                onClick={generateAiAnalysis}
                disabled={generatingPdf}
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold px-8 py-3 rounded-full shadow-2xl transition-all hover:scale-110 hover:rotate-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generatingPdf ? "Generating..." : "Generate AI Analysis"}
              </button>
            </div>

            {/* Loading State for PDF Generation */}
            {generatingPdf && (
              <div className="mt-10 w-full h-[600px] border-4 border-white/20 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm bg-white/5 flex flex-col items-center justify-center">
                <div className="relative">
                  <div className="w-24 h-24 border-8 border-white/20 border-t-white rounded-full animate-spin"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-4xl">
                    📊
                  </div>
                </div>
                <p className="text-white text-xl font-bold mt-6 animate-pulse">Generating AI Analysis Report...</p>
                <p className="text-white/70 text-sm mt-2">Please wait while we prepare your PDF</p>
              </div>
            )}

            {/* PDF Viewer */}
            {aiReport && !generatingPdf && (
              <div className="mt-10 w-full h-[600px] border-4 border-white/20 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm">
                <PDFViewer width="100%" height="100%">
                  <StudentReport
                    subjectName={subject?.subject_name || "Unknown Subject"}
                    grades={pdfGrades}
                    aiAnalysis={{
                      analysis: aiReport,
                      passedStudents: passedStudents.map(
                        (s) => `${s.name} (${s.average})`
                      ),
                      failedStudents: failedStudents.map(
                        (s) => `${s.name} (${s.average})`
                      ),
                    }}
                  />
                </PDFViewer>
              </div>
            )}
          </>
        )}
      </div>

      <footer className="mt-12 text-white/80 text-sm backdrop-blur-sm bg-white/5 px-6 py-3 rounded-full relative z-10">
        © {new Date().getFullYear()} John Michael N. Pugales | BSIT Student
      </footer>

      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
