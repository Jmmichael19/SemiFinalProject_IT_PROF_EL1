import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import supabase from "../lib/supabase";

// Toast Notification (same style as Subjects/Grades)
const Toast = ({ message, type, onClose }) => {
  React.useEffect(() => {
    const t = setTimeout(onClose, 1000);
    return () => clearTimeout(t);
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

// ✅ Confirmation Toast for delete action
const ConfirmToast = ({ message, onConfirm, onCancel }) => {
  return (
    <div className="fixed top-6 right-6 bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-6 py-4 rounded-2xl shadow-2xl z-50 flex flex-col gap-3 backdrop-blur-xl border border-white/20 animate-[slideIn_0.35s_ease-out]">
      <span className="font-semibold text-lg">{message}</span>
      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="bg-white/20 hover:bg-white/30 px-4 py-1 rounded-lg text-sm font-semibold"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="bg-white/20 hover:bg-white/30 px-4 py-1 rounded-lg text-sm font-semibold"
        >
          Yes
        </button>
      </div>
    </div>
  );
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmToast, setConfirmToast] = useState(null); // ✅ Added confirmation toast state

  const [formData, setFormData] = useState({
    id: null,
    student_number: "",
    first_name: "",
    last_name: "",
    course: "",
    year_level: "",
  });

  const showToast = (message, type = "info") => {
    setToast({ message, type });
  };

  // Fetch students from Supabase
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("last_name", { ascending: true });

      if (error) {
        console.error("Error fetching students:", error);
        showToast("Failed to load students", "error");
      } else {
        setStudents(data || []);
      }
    } catch (err) {
      console.error("Unexpected fetch error:", err);
      showToast("Unexpected error while loading students", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const openAddModal = () => {
    setFormData({
      id: null,
      student_number: "",
      first_name: "",
      last_name: "",
      course: "",
      year_level: "",
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const openEditModal = (student) => {
    setFormData({
      id: student.id ?? null,
      student_number: student.student_number ?? "",
      first_name: student.first_name ?? "",
      last_name: student.last_name ?? "",
      course: student.course ?? "",
      year_level: student.year_level ?? "",
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // Add or Update Student
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const studentData = {
      student_number: formData.student_number.trim(),
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      course: formData.course.trim(),
      year_level:
        formData.year_level !== "" && formData.year_level != null
          ? parseInt(formData.year_level, 10)
          : null,
    };

    try {
      if (isEditing && formData.id) {
        const { error } = await supabase
          .from("students")
          .update(studentData)
          .eq("id", formData.id);

        if (error) {
          console.error("Update error:", error);
          showToast("Failed to update student", "error");
        } else {
          showToast("Student updated successfully", "success");
          closeModal();
          fetchStudents();
        }
      } else {
        const { error } = await supabase.from("students").insert([studentData]);
        if (error) {
          console.error("Insert error:", error);
          showToast("Failed to add student", "error");
        } else {
          showToast("Student added successfully", "success");
          closeModal();
          fetchStudents();
        }
      }
    } catch (err) {
      console.error("Unexpected error on save:", err);
      showToast("Unexpected error while saving", "error");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete Student (with confirm toast)
  const handleDelete = (id) => {
    setConfirmToast({
      message: "Are you sure you want to delete this student?",
      onConfirm: async () => {
        setConfirmToast(null);
        setLoading(true);
        try {
          const { error } = await supabase.from("students").delete().eq("id", id);
          if (error) {
            console.error("Delete error:", error);
            showToast("Failed to delete student", "error");
          } else {
            showToast("Student deleted successfully", "success");
            fetchStudents();
          }
        } catch (err) {
          console.error("Unexpected delete error:", err);
          showToast("Unexpected error while deleting", "error");
        } finally {
          setLoading(false);
        }
      },
      onCancel: () => setConfirmToast(null),
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-700 flex flex-col items-center p-6 relative overflow-hidden">
      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* ✅ Confirm Toast */}
      {confirmToast && (
        <ConfirmToast
          message={confirmToast.message}
          onConfirm={confirmToast.onConfirm}
          onCancel={confirmToast.onCancel}
        />
      )}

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
        <h1 className="text-2xl font-bold text-white drop-shadow-lg">
          Student Management
        </h1>
        <div className="flex gap-6">
          <Link
            to="/"
            className="text-white hover:text-pink-300 font-semibold transition-all hover:scale-110"
          >
            Home
          </Link>
          <Link
            to="/subjects"
            className="text-white hover:text-pink-300 font-semibold transition-all hover:scale-110"
          >
            Subjects
          </Link>
          <Link
            to="/grades"
            className="text-white hover:text-pink-300 font-semibold transition-all hover:scale-110"
          >
            Grades
          </Link>
        </div>
      </nav>

      {/* Main Card */}
      <div className="bg-white/10 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl w-full max-w-6xl border border-white/20 relative z-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-4xl font-bold text-white drop-shadow-lg">
            Students
          </h2>
          <button
            onClick={openAddModal}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-bold px-8 py-3 rounded-full shadow-2xl transition-all hover:scale-110 hover:rotate-3"
            disabled={loading}
          >
            Add Student
          </button>
        </div>

        <div className="overflow-x-auto bg-white/5 rounded-2xl p-6 backdrop-blur-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                <th className="py-4 px-6 rounded-l-xl">Student No.</th>
                <th className="py-4 px-6">First Name</th>
                <th className="py-4 px-6">Last Name</th>
                <th className="py-4 px-6">Course</th>
                <th className="py-4 px-6">Year Level</th>
                <th className="py-4 px-6 text-center rounded-r-xl">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && students.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-12 text-white/70 italic"
                  >
                    Loading...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-12 text-white/70 italic"
                  >
                    No students found.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-white/10 border-t border-white/10 transition-all"
                  >
                    <td className="py-4 px-6 text-white">
                      {student.student_number}
                    </td>
                    <td className="py-4 px-6 text-white">
                      {student.first_name}
                    </td>
                    <td className="py-4 px-6 text-white">
                      {student.last_name}
                    </td>
                    <td className="py-4 px-6 text-white">{student.course}</td>
                    <td className="py-4 px-6 text-white">
                      {student.year_level}
                    </td>
                    <td className="py-4 px-6 text-center space-x-3">
                      <button
                        onClick={() => openEditModal(student)}
                        className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-full text-sm font-semibold shadow-lg transition-all hover:scale-110"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white rounded-full text-sm font-semibold shadow-lg transition-all hover:scale-110"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50">
          <div
            className="bg-gradient-to-br from-white to-gray-50 p-10 rounded-3xl shadow-2xl w-[500px] relative border-4 border-white/20"
            style={{ animation: "scaleIn 0.3s ease-out" }}
          >
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-3xl shadow-xl">
              {isEditing ? "" : ""}
            </div>
            <h3 className="text-3xl font-bold mb-6 text-center text-gray-800 mt-4">
              {isEditing ? "Edit Student" : "Add New Student"}
            </h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                type="text"
                name="student_number"
                placeholder="Student Number"
                value={formData.student_number}
                onChange={handleChange}
                required
                className="border-2 border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-indigo-400 transition-all"
              />
              <input
                type="text"
                name="first_name"
                placeholder="First Name"
                value={formData.first_name}
                onChange={handleChange}
                required
                className="border-2 border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-indigo-400 transition-all"
              />
              <input
                type="text"
                name="last_name"
                placeholder="Last Name"
                value={formData.last_name}
                onChange={handleChange}
                required
                className="border-2 border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-indigo-400 transition-all"
              />
              <input
                type="text"
                name="course"
                placeholder="Course"
                value={formData.course}
                onChange={handleChange}
                required
                className="border-2 border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-indigo-400 transition-all"
              />
              <input
                type="number"
                name="year_level"
                placeholder="Year Level"
                value={formData.year_level ?? ""}
                onChange={handleChange}
                min="1"
                max="5"
                className="border-2 border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-indigo-400 transition-all"
                required
              />
              <div className="flex justify-between mt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all hover:scale-105"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all hover:scale-105"
                >
                  {isEditing ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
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
        @keyframes scaleIn {
          from {
            transform: scale(0.96);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
