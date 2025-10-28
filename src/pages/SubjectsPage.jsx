import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import supabase from "../lib/supabase";

// Toast Notification Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 1000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor =
    type === "success"
      ? "bg-gradient-to-r from-green-500 to-emerald-500"
      : type === "error"
      ? "bg-gradient-to-r from-red-500 to-rose-500"
      : type === "warning"
      ? "bg-gradient-to-r from-amber-500 to-orange-500"
      : "bg-gradient-to-r from-blue-500 to-cyan-500";

  return (
    <div
      className={`fixed top-6 right-6 ${bgColor} text-white px-6 py-4 rounded-2xl shadow-2xl z-50 flex items-center gap-3 backdrop-blur-xl border border-white/20`}
      style={{ animation: "slideIn 0.5s ease-out" }}
    >
      <span className="text-2xl">
        {type === "success"
          ? "✅"
          : type === "error"
          ? "❌"
          : type === "warning"
          ? "⚠️"
          : "ℹ️"}
      </span>
      <span className="font-semibold">{message}</span>
    </div>
  );
};

// ✅ Confirmation Toast Component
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

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmToast, setConfirmToast] = useState(null); // ✅ Added
  const [formData, setFormData] = useState({
    id: "",
    subject_code: "",
    subject_name: "",
    instructor: "",
  });

  const showToast = (message, type = "info") => {
    setToast({ message, type });
  };

  // ✅ Load subjects
  const fetchSubjects = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .order("subject_name", { ascending: true });

    if (error) {
      console.error("Error fetching subjects:", error.message);
    } else {
      setSubjects(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // ✅ Open Add Modal
  const openAddModal = () => {
    setFormData({
      id: "",
      subject_code: "",
      subject_name: "",
      instructor: "",
    });
    setIsEditing(false);
    setShowModal(true);
  };

  // ✅ Open Edit Modal
  const openEditModal = (subject) => {
    setFormData(subject);
    setIsEditing(true);
    setShowModal(true);
  };

  // ✅ Handle Input
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ Add or Update Subject
  const handleSubmit = async (e) => {
    e.preventDefault();

    const subjectData = {
      subject_code: formData.subject_code.trim(),
      subject_name: formData.subject_name.trim(),
      instructor: formData.instructor.trim(),
    };

    let result;
    if (isEditing) {
      result = await supabase
        .from("subjects")
        .update(subjectData)
        .eq("id", formData.id);
    } else {
      result = await supabase.from("subjects").insert([subjectData]);
    }

    const { error } = result;
    if (error) {
      console.error("Error saving subject:", error.message);
      showToast("Failed to save subject!", "error");
    } else {
      showToast(
        isEditing
          ? "Subject updated successfully!"
          : "Subject added successfully!",
        "success"
      );
      setShowModal(false);
      fetchSubjects();
    }
  };

  // ✅ Delete Subject with Confirm Toast
  const handleDelete = (id) => {
    setConfirmToast({
      message: "Are you sure you want to delete this subject?",
      onConfirm: async () => {
        setConfirmToast(null);
        setLoading(true);
        try {
          const { error } = await supabase
            .from("subjects")
            .delete()
            .eq("id", id);
          if (error) {
            console.error("Error deleting subject:", error.message);
            showToast("Failed to delete subject!", "error");
          } else {
            showToast("Subject deleted successfully!", "success");
            fetchSubjects();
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
      {/* Toasts */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      {confirmToast && (
        <ConfirmToast
          message={confirmToast.message}
          onConfirm={confirmToast.onConfirm}
          onCancel={confirmToast.onCancel}
        />
      )}

      {/* Animated Background */}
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
          Subjects Management
        </h1>
        <div className="flex gap-6">
          <Link
            to="/"
            className="text-white hover:text-pink-300 font-semibold transition-all hover:scale-110"
          >
            Home
          </Link>
          <Link
            to="/students"
            className="text-white hover:text-pink-300 font-semibold transition-all hover:scale-110"
          >
            Students
          </Link>
          <Link
            to="/grades"
            className="text-white hover:text-pink-300 font-semibold transition-all hover:scale-110"
          >
            Grades
          </Link>
        </div>
      </nav>

      {/* Main Table */}
      <div className="bg-white/10 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl w-full max-w-6xl border border-white/20 relative z-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-4xl font-bold text-white drop-shadow-lg">
            Subjects
          </h2>
          <button
            onClick={openAddModal}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-bold px-8 py-3 rounded-full shadow-2xl transition-all hover:scale-110 hover:rotate-3"
          >
            Add Subject
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white/5 rounded-2xl p-6 backdrop-blur-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                <th className="py-4 px-6 rounded-l-xl">Subject Code</th>
                <th className="py-4 px-6">Subject Name</th>
                <th className="py-4 px-6">Instructor</th>
                <th className="py-4 px-6 text-center rounded-r-xl">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-12 text-white/70 text-lg italic"
                  >
                    Loading subjects...
                  </td>
                </tr>
              ) : subjects.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-12 text-white/70 text-lg italic"
                  >
                    No subjects found.
                  </td>
                </tr>
              ) : (
                subjects.map((subject) => (
                  <tr
                    key={subject.id}
                    className="hover:bg-white/10 border-t border-white/10 transition-all"
                  >
                    <td className="py-4 px-6 text-white">
                      {subject.subject_code}
                    </td>
                    <td className="py-4 px-6 text-white">
                      {subject.subject_name}
                    </td>
                    <td className="py-4 px-6 text-white">
                      {subject.instructor}
                    </td>
                    <td className="py-4 px-6 text-center space-x-3">
                      <button
                        onClick={() => openEditModal(subject)}
                        className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-full text-sm font-semibold shadow-lg transition-all hover:scale-110"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(subject.id)}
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
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50">
          <div
            className="bg-gradient-to-br from-white to-gray-50 p-10 rounded-3xl shadow-2xl w-[500px] relative border-4 border-white/20"
            style={{ animation: "scaleIn 0.3s ease-out" }}
          >
            <h3 className="text-3xl font-bold mb-6 text-center text-gray-800 mt-4">
              {isEditing ? "Edit Subject" : "Add New Subject"}
            </h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <input
                type="text"
                name="subject_code"
                placeholder="Subject Code"
                value={formData.subject_code}
                onChange={handleChange}
                required
                className="border-2 border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-indigo-400 transition-all"
              />
              <input
                type="text"
                name="subject_name"
                placeholder="Subject Name"
                value={formData.subject_name}
                onChange={handleChange}
                required
                className="border-2 border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-indigo-400 transition-all"
              />
              <input
                type="text"
                name="instructor"
                placeholder="Instructor"
                value={formData.instructor}
                onChange={handleChange}
                required
                className="border-2 border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-indigo-400 transition-all"
              />
              <div className="flex justify-between mt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
            transform: scale(0.9);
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
