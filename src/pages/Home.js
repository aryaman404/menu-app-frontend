import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MenuSection from "../components/MenuSection";
import WeeklyMenu from "../components/WeeklyMenu";
import AdSlot from "../components/AdSlot";
import { useDarkMode } from "../contexts/DarkModeContext";
const Home = () => {
  const navigate = useNavigate();
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const [visitors, setVisitors] = useState({
    total: 0,
    today: 0,
  });

  const [adConfig, setAdConfig] = useState(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);

    const fetchVisitors = async () => {
      try {
        const alreadyVisited = localStorage.getItem("visited");

        let url = "https://menu-app-2le6.onrender.com/api/visitors";

        if (!alreadyVisited) {
          url += "?new=true";
          localStorage.setItem("visited", "true");
        }

        const res = await fetch(url);
        const data = await res.json();
        setVisitors(data);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchAdConfig = async () => {
      try {
        const res = await fetch("https://menu-app-2le6.onrender.com/api/ads/config");
        const data = await res.json();
        setAdConfig(data);
      } catch (err) {
        console.error(err);
      }
    };

    const checkSuperAdmin = () => {
      const role = localStorage.getItem("role");
      setIsSuperAdmin(role === "superadmin");
    };

    fetchVisitors();
    fetchAdConfig();
    checkSuperAdmin();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div style={styles.container(isMobile, isDarkMode)}>
      {/* NAVBAR */}
      <div style={styles.navbar(isMobile, isDarkMode)}>
        {/* LEFT SIDE */}
        <div style={{ width: "100%" }}>
          <h1 style={styles.title(isMobile, isDarkMode)}>🍽️ Balaji PG</h1>

          {/* 🔥 Managed + Visitor inline */}
          <div style={styles.metaRow}>
            <p style={styles.managedBy}>
              Managed by : <span style={styles.name}>Manas</span>
            </p>

            <p style={styles.visitor}>👁️ {visitors.today}</p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div style={styles.navbarRight}>
          <button
            onClick={toggleDarkMode}
            style={styles.darkModeToggle(isDarkMode)}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? "☀️" : "🌙"}
          </button>
          <button
            onClick={() => navigate("/admin")}
            style={styles.button(isMobile, isDarkMode)}
          >
            Admin
          </button>
        </div>
      </div>

      {/* MENU */}
      <div style={styles.grid(isMobile)}>
        <MenuSection type="breakfast" />

        {/* Ad between Breakfast and Lunch */}
        {adConfig?.position?.betweenBreakfastLunch && (
          <AdSlot
            position="betweenBreakfastLunch"
            adConfig={adConfig}
            isSuperAdmin={isSuperAdmin}
          />
        )}

        <MenuSection type="lunch" />

        {/* Ad between Lunch and Dinner */}
        {adConfig?.position?.betweenLunchDinner && (
          <AdSlot
            position="betweenLunchDinner"
            adConfig={adConfig}
            isSuperAdmin={isSuperAdmin}
          />
        )}

        <MenuSection type="dinner" />
      </div>

      {/* Ad at bottom of page */}
      {adConfig?.position?.bottomPage && (
        <AdSlot
          position="bottomPage"
          adConfig={adConfig}
          isSuperAdmin={isSuperAdmin}
        />
      )}

      <WeeklyMenu />
    </div>
  );
};

export default Home;

/* 🎨 STYLES */
const styles = {
  container: (isMobile, isDarkMode) => ({
    padding: isMobile ? "15px" : "30px",
    background: isDarkMode ? "#1a1a1a" : "#f8f8f8",
    minHeight: "100vh",
    fontFamily: "Arial",
    color: isDarkMode ? "#ffffff" : "#000000",
    transition: "background 0.3s ease, color 0.3s ease",
  }),

  navbar: (isMobile, isDarkMode) => ({
    display: "flex",
    flexDirection: isMobile ? "column" : "row",
    justifyContent: "space-between",
    alignItems: isMobile ? "flex-start" : "center",
    marginBottom: "20px",
    gap: "10px",
    background: isDarkMode ? "#2d2d2d" : "#ffffff",
    padding: "15px",
    borderRadius: "12px",
    boxShadow: isDarkMode
      ? "0 2px 8px rgba(0,0,0,0.3)"
      : "0 2px 8px rgba(0,0,0,0.1)",
    transition: "background 0.3s ease, box-shadow 0.3s ease",
  }),

  navbarRight: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
  },

  title: (isMobile, isDarkMode) => ({
    color: isDarkMode ? "#ffffff" : "#e23744",
    fontSize: isMobile ? "20px" : "28px",
    margin: 0,
    transition: "color 0.3s ease",
  }),

  /* 🔥 NEW ROW FOR MANAGED + VISITOR */
  metaRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "4px",
  },

  managedBy: {
    fontSize: "13px",
    color: "#777",
    margin: 0,
  },

  name: {
    color: "#e23744",
    fontWeight: "bold",
  },

  visitor: {
    fontSize: "13px",
    fontWeight: "bold",
    color: "#e23744",
  },

  darkModeToggle: (isDarkMode) => ({
    padding: "10px",
    borderRadius: "50%",
    border: "none",
    background: isDarkMode ? "#4a4a4a" : "#f0f0f0",
    color: isDarkMode ? "#ffffff" : "#333333",
    fontSize: "16px",
    cursor: "pointer",
    width: "40px",
    height: "40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  }),

  button: (isMobile, isDarkMode) => ({
    width: isMobile ? "100%" : "auto",
    padding: "10px 16px",
    borderRadius: "20px",
    border: "none",
    background: isDarkMode ? "#4a4a4a" : "#e23744",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "background 0.3s ease",
  }),

  grid: (isMobile) => ({
    display: "grid",
    gridTemplateColumns: isMobile
      ? "1fr"
      : "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
  }),
};
