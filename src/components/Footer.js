import React from "react";
import { useDarkMode } from "../contexts/DarkModeContext";

const Footer = () => {
  const { isDarkMode } = useDarkMode();
  return (
    <footer style={styles.footer(isDarkMode)}>
      <div style={styles.inner}>
        <p style={styles.text(isDarkMode)}>
          👨‍💻 Developed by <span style={styles.name(isDarkMode)}>Aryaman</span>
        </p>

        <div style={styles.links}>
          {/* EMAIL */}
          <a
            href="mailto:pune76855mail@gmail.com"
            style={styles.link(isDarkMode)}
          >
            📧 Email
          </a>

          {/* LINKEDIN */}
          <a
            href="https://www.linkedin.com/in/aryaman-mahato"
            target="_blank"
            rel="noopener noreferrer"
            style={styles.link(isDarkMode)}
          >
            🔗 LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

/* 🎨 STYLES */
const styles = {
  footer: (isDarkMode) => ({
    width: "100%",
    background: isDarkMode ? "#1a1a1a" : "#ffffff",
    borderTop: `1px solid ${isDarkMode ? "#333" : "#eee"}`,
    padding: "12px 10px",
    marginTop: "auto", // 👈 important for sticky bottom layout
  }),

  inner: {
    maxWidth: "900px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "6px",
  },

  text: (isDarkMode) => ({
    fontSize: "12px",
    color: isDarkMode ? "#ccc" : "#555",
    margin: 0,
  }),

  name: (isDarkMode) => ({
    color: isDarkMode ? "#ff6b7d" : "#e23744",
    fontWeight: "bold",
  }),

  links: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
    justifyContent: "center",
  },

  link: (isDarkMode) => ({
    fontSize: "12px",
    textDecoration: "none",
    color: isDarkMode ? "#bbb" : "#333",
    fontWeight: "500",
  }),
};
