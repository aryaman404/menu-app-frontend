import React, { useEffect, useState } from "react";
import { useDarkMode } from "../contexts/DarkModeContext";

const MenuSection = ({ type }) => {
  const { isDarkMode } = useDarkMode();
  const [menu, setMenu] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const [, forceUpdate] = useState(0);

  // ✅ MEAL TIMINGS
  const timings = {
    breakfast: "8:00 AM - 10:00 AM",
    lunch: "1:00 PM - 2:30 PM",
    dinner: "8:00 PM - 10:00 PM",
  };

  const fetchMenu = async () => {
    try {
      const res = await fetch(`https://menu-app-2le6.onrender.com/api/menu/${type}`);
      const data = await res.json();
      setMenu(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMenu();

    const interval = setInterval(fetchMenu, 30000);

    const timeInterval = setInterval(() => {
      forceUpdate((n) => n + 1);
    }, 60000);

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      clearInterval(interval);
      clearInterval(timeInterval);
      window.removeEventListener("resize", handleResize);
    };
  }, [type]);

  // ✅ RELATIVE TIME
  const getRelativeTime = (date) => {
    if (!date) return "Not updated";

    const now = new Date();
    const past = new Date(date);

    const diff = Math.floor((now - past) / 1000);

    if (diff < 60) return "Just now";

    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins} min ago`;

    const hrs = Math.floor(diff / 3600);
    if (hrs < 24) return `${hrs} hr ago`;

    const days = Math.floor(diff / 86400);
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;

    return past.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  if (!menu) return <p>Loading {type}...</p>;

  return (
    <div style={styles.card(isMobile, isDarkMode)}>
      {/* 🍽️ TITLE */}
      <h2 style={styles.title(isMobile, isDarkMode)}>
        {type === "breakfast" && "🍳 "}
        {type === "lunch" && "🍛 "}
        {type === "dinner" && "🍲 "}
        {type.toUpperCase()}
      </h2>

      {/* ⏰ TIMING BADGE */}
      <div style={styles.timing}>⏰ {timings[type]}</div>

      {/* 🍴 ITEMS */}
      {/* 🍴 ITEMS */}
      <div style={styles.itemsGrid(type)}>
        {menu.items.length === 0 ? (
          <p style={styles.empty}>No items available</p>
        ) : (
          menu.items.map((item, i) => (
            <div key={i} style={styles.itemCard(isDarkMode)}>
              <div style={styles.imageWrapper}>
                <img src={item.imageUrl} alt={item.name} style={styles.image} />
              </div>
              <div style={styles.itemName(isDarkMode)}>{item.name}</div>
            </div>
          ))
        )}
      </div>

      {/* ⏱️ UPDATED TIME */}
      <p style={styles.time(isMobile, isDarkMode)}>
        Updated: {getRelativeTime(menu.updatedAt)}
      </p>
    </div>
  );
};

export default MenuSection;

/* 🎨 STYLES */
const styles = {
  card: (isMobile, isDarkMode) => ({
    background: isDarkMode ? "#2d2d2d" : "#fff",
    padding: isMobile ? "15px" : "20px",
    borderRadius: "16px",
    boxShadow: isDarkMode
      ? "0 2px 10px rgba(0,0,0,0.3)"
      : "0 2px 10px rgba(0,0,0,0.08)",
    textAlign: "center",
    color: isDarkMode ? "#ffffff" : "#000000",
    transition: "background 0.3s ease, box-shadow 0.3s ease, color 0.3s ease",
  }),

  title: (isMobile, isDarkMode) => ({
    marginBottom: "6px",
    color: isDarkMode ? "#ffffff" : "#333",
    fontSize: isMobile ? "18px" : "22px",
    textAlign: "center",
    transition: "color 0.3s ease",
  }),

  /* 🔥 NEW TIMING STYLE */
  timing: {
    fontSize: "12px",
    fontWeight: "bold",
    color: "#e23744",
    background: "#fff0f0",
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: "20px",
    marginBottom: "12px",
  },

  itemsGrid: (type) => ({
    display: "grid",
    gridTemplateColumns:
      type === "breakfast"
        ? "repeat(auto-fit, 120px)"
        : "repeat(auto-fill, minmax(120px, 1fr))",
    gap: "12px",
    justifyContent: "center",
  }),

  itemCard: (isDarkMode) => ({
    background: isDarkMode ? "#3d3d3d" : "#fafafa",
    borderRadius: "12px",
    overflow: "hidden",
    textAlign: "center",
    width: "120px", // keeps uniform card size
    transition: "background 0.3s ease",
  }),

  imageWrapper: {
    width: "100%",
    height: "100px",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  itemName: (isDarkMode) => ({
    padding: "8px",
    fontSize: "14px",
    fontWeight: "bold",
    color: isDarkMode ? "#ffffff" : "#000000",
    transition: "color 0.3s ease",
  }),

  empty: {
    color: "#aaa",
    fontStyle: "italic",
  },

  time: (isMobile, isDarkMode) => ({
    fontSize: isMobile ? "10px" : "12px",
    color: isDarkMode ? "#cccccc" : "#999",
    marginTop: "10px",
    transition: "color 0.3s ease",
  }),
};
