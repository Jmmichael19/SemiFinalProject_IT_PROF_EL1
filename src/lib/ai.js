// src/lib/ai.js
import { GoogleGenAI } from "@google/genai";
import supabase from "./supabase";

// ✅ Initialize Gemini client using API key from .env
const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

/**
 * studentsAnalyzer(subjectId)
 * Fetches students and grades for a given subject, sends data to Gemini for analysis,
 * and returns a structured JSON result.
 */
export async function studentsAnalyzer(subjectId) {
  try {
    // ✅ Fetch all students with their grades for this subject
    const { data: gradesData, error: gradesError } = await supabase
      .from("grades")
      .select(
        "*, students(first_name, last_name, student_number), subjects(subject_code, subject_name)"
      )
      .eq("subject_id", subjectId);

    if (gradesError) throw gradesError;

    if (!gradesData || gradesData.length === 0) {
      return {
        analysis: "No grades found for this subject.",
        passedStudents: [],
        failedStudents: [],
      };
    }

    // ✅ Format data for AI
    const formattedData = gradesData.map((g) => ({
      name: `${g.students?.first_name ?? "Unknown"} ${g.students?.last_name ?? ""}`.trim(),
      student_number: g.students?.student_number,
      subject: g.subjects?.subject_code,
      prelim: g.prelim,
      midterm: g.midterm,
      semifinal: g.semifinal,
      final: g.final,
    }));

    const subjectName = gradesData[0]?.subjects?.subject_name || "Unknown Subject";

    // ✅ Construct the AI prompt
    const prompt = `
You are an academic performance analyzer.
Analyze the following student grade data for subject "${subjectName}" and return a structured JSON response.

Grades use the 1.0 - 5.0 scale (1.0 = Excellent, 3.0 = Passing, 5.0 = Failing).

Provide:
1. A short paragraph analysis summary (string, key: "analysis").
2. An array of passed students (key: "passedStudents").
3. An array of failed students (key: "failedStudents").

Data:
${JSON.stringify(formattedData, null, 2)}

Return JSON format only:
{
  "analysis": "text",
  "passedStudents": [],
  "failedStudents": []
}
`;

    // ✅ Send to Gemini using new API structure
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const text = response.output_text || response.text || "";

    // ✅ Try to parse Gemini response as JSON
    try {
      return JSON.parse(text);
    } catch {
      console.warn("⚠️ Gemini returned non-JSON. Returning raw text instead.");
      return {
        analysis: text,
        passedStudents: [],
        failedStudents: [],
      };
    }
  } catch (error) {
    console.error("AI analysis error:", error.message);
    return {
      analysis: "Error generating AI analysis.",
      passedStudents: [],
      failedStudents: [],
    };
  }
}
