// src/lib/ai.js
import { GoogleGenAI } from "@google/genai";
import supabase from "./supabase";

// ✅ Initialize Gemini client using API key from .env
const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

/**
 * System configuration for Gemini model
 * This acts like "system instructions" to guide behavior and format.
 */
const aiConfig = {
  model: "gemini-2.5-flash",
  systemInstruction: `
You are an academic performance analyzer AI.
You specialize in evaluating student grades using the Philippine grading scale (1.0–5.0).

- 1.0–1.5: Excellent
- 1.6–2.0: Very Good
- 2.1–2.5: Good
- 2.6–3.0: Passing
- 3.1–5.0: Failing

Your task is to:
1. Summarize class performance in one paragraph.
2. List students who passed (grade <= 3.0).
3. List students who failed (grade > 3.0).
Always return a **valid JSON** object with:
{
  "analysis": "string",
  "passedStudents": [],
  "failedStudents": []
}
`,
};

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

    // ✅ User-level message (the "content" of the conversation)
    const userPrompt = `
Analyze the following student grade data for "${subjectName}".
Data:
${JSON.stringify(formattedData, null, 2)}
`;

    // ✅ Send structured request to Gemini
    const response = await ai.models.generateContent({
      model: aiConfig.model,
      systemInstruction: aiConfig.systemInstruction,
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    });

    const text = response.output_text || response.text || "";

    // ✅ Parse JSON safely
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
