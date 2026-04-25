import React, { useEffect, useState } from "react";
import { useDarkMode } from "../contexts/DarkModeContext";

const WeeklyMenu = () => {
  const { isDarkMode } = useDarkMode();
  const [weekData, setWeekData] = useState([]);

  useEffect(() => {
    fetch("https://menu-app-2le6.onrender.com/api/weekly-menu")
      .then((res) => res.json())
      .then((data) => {
        setWeekData(data?.data || []);
      })
      .catch((err) => console.log(err));
  }, []);

  // 👉 get today name
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });

  return (
    <div style={styles.wrapper}>
      <div style={styles.card(isDarkMode)}>
        <h2 style={styles.title(isDarkMode)}>📅 This Week’s Menu</h2>

        {/* 🔥 MOBILE SCROLL WRAPPER */}
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.headerRow(isDarkMode)}>
                <th>Day</th>
                <th>Breakfast</th>
                <th>Lunch</th>
                <th>Dinner</th>
              </tr>
            </thead>

            <tbody>
              {weekData.length === 0 ? (
                <tr>
                  <td colSpan="4" style={styles.empty(isDarkMode)}>
                    No menu available
                  </td>
                </tr>
              ) : (
                weekData.map((row, i) => {
                  const isToday = row.day === today;

                  return (
                    <tr
                      key={i}
                      style={{
                        ...styles.row(isDarkMode),
                        ...(isToday ? styles.todayRow(isDarkMode) : {}),
                      }}
                    >
                      <td style={styles.dayCell(isToday, isDarkMode)}>
                        {row.day}
                      </td>
                      <td>{row.breakfast || "-"}</td>
                      <td>{row.lunch || "-"}</td>
                      <td>{row.dinner || "-"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <p style={styles.note(isDarkMode)}>
          🔄 Menu resets every Monday automatically
        </p>
      </div>
    </div>
  );
};

export default WeeklyMenu;

/* 🎨 MODERN ZOMATO-STYLE UI */
const styles = {
  wrapper: {
    padding: "15px",
    display: "flex",
    justifyContent: "center",
  },

  card: (isDarkMode) => ({
    width: "100%",
    maxWidth: "900px",
    background: isDarkMode ? "#2d2d2d" : "#fff",
    borderRadius: "16px",
    boxShadow: isDarkMode
      ? "0 2px 12px rgba(0,0,0,0.3)"
      : "0 2px 12px rgba(0,0,0,0.08)",
    padding: "15px",
    color: isDarkMode ? "#ffffff" : "#000000",
    transition: "background 0.3s ease, box-shadow 0.3s ease, color 0.3s ease",
  }),

  title: (isDarkMode) => ({
    textAlign: "center",
    marginBottom: "12px",
    fontSize: "18px",
    color: isDarkMode ? "#ffffff" : "#333",
    transition: "color 0.3s ease",
  }),

  /* 🔥 IMPORTANT MOBILE FIX */
  tableWrapper: {
    overflowX: "auto",
    overflowY: "auto",

    maxHeight: "400px", // 👈 important for vertical scroll to appear nicely
    paddingBottom: "6px",

    scrollBehavior: "smooth",

    scrollbarWidth: "thin",
    scrollbarColor: "#e23744 #f1f1f1",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "500px",
    fontSize: "13px",
  },

  headerRow: (isDarkMode) => ({
    background: isDarkMode ? "#3d3d3d" : "#fafafa",
    color: isDarkMode ? "#ffffff" : "#444",
    textAlign: "left",
    transition: "background 0.3s ease, color 0.3s ease",
  }),

  row: (isDarkMode) => ({
    borderBottom: `1px solid ${isDarkMode ? "#555" : "#eee"}`,
    transition: "0.2s",
  }),

  todayRow: (isDarkMode) => ({
    background: isDarkMode ? "#4a2a2a" : "#fff3f3",
  }),

  dayCell: (isToday, isDarkMode) => ({
    fontWeight: isToday ? "bold" : "normal",
    color: isToday ? "#e23744" : isDarkMode ? "#cccccc" : "#333",
    transition: "color 0.3s ease",
  }),

  empty: (isDarkMode) => ({
    textAlign: "center",
    padding: "20px",
    color: isDarkMode ? "#888" : "#aaa",
    transition: "color 0.3s ease",
  }),

  note: (isDarkMode) => ({
    marginTop: "10px",
    fontSize: "11px",
    color: isDarkMode ? "#888" : "#999",
    textAlign: "center",
  }),
};
