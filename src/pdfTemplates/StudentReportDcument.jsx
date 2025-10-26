import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

// ✅ PDF Styling
const styles = StyleSheet.create({
  page: { padding: 30, fontSize: 12, fontFamily: "Helvetica" },
  header: { fontSize: 18, textAlign: "center", marginBottom: 15, fontWeight: "bold" },
  section: { marginBottom: 10 },
  table: {
    display: "table",
    width: "auto",
    borderWidth: 1,
    borderColor: "#000",
    marginTop: 8,
  },
  tableRow: { flexDirection: "row" },
  tableCellHeader: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    padding: 4,
    fontWeight: "bold",
    borderRightWidth: 1,
  },
  tableCell: { flex: 1, padding: 4, borderRightWidth: 1 },
  listItem: { marginLeft: 10 },
});

export default function StudentReport({ subjectName, grades, aiAnalysis }) {
  const { analysis, passedStudents = [], failedStudents = [] } = aiAnalysis || {};

  return (
    <Document>
      <Page style={styles.page}>
        {/* Title */}
        <Text style={styles.header}>📘 {subjectName} - AI Performance Report</Text>

        {/* AI Summary */}
        <View style={styles.section}>
          <Text style={{ fontWeight: "bold", marginBottom: 4 }}>AI Summary:</Text>
          <Text>{analysis || "No AI analysis available."}</Text>
        </View>

        {/* Grades Table */}
        <View style={styles.section}>
          <Text style={{ fontWeight: "bold", marginBottom: 4 }}>Student Grades:</Text>
          <View style={styles.table}>
            {/* Header Row */}
            <View style={styles.tableRow}>
              {["Student #", "Name", "Prelim", "Midterm", "Semifinal", "Final"].map((h) => (
                <Text key={h} style={styles.tableCellHeader}>
                  {h}
                </Text>
              ))}
            </View>
            {/* Data Rows */}
            {grades.map((g, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={styles.tableCell}>{g.student_number}</Text>
                <Text style={styles.tableCell}>{g.name}</Text>
                <Text style={styles.tableCell}>{g.prelim}</Text>
                <Text style={styles.tableCell}>{g.midterm}</Text>
                <Text style={styles.tableCell}>{g.semifinal}</Text>
                <Text style={styles.tableCell}>{g.final}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Passed / Failed Lists */}
        <View style={styles.section}>
          <Text style={{ fontWeight: "bold" }}>✅ Passed Students:</Text>
          {passedStudents.length > 0 ? (
            passedStudents.map((s, i) => <Text key={i} style={styles.listItem}>• {s}</Text>)
          ) : (
            <Text style={styles.listItem}>None</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={{ fontWeight: "bold" }}>❌ Failed Students:</Text>
          {failedStudents.length > 0 ? (
            failedStudents.map((s, i) => <Text key={i} style={styles.listItem}>• {s}</Text>)
          ) : (
            <Text style={styles.listItem}>None</Text>
          )}
        </View>
      </Page>
    </Document>
  );
}
 