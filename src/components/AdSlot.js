import React, { useEffect, useState } from "react";
import { useDarkMode } from "../contexts/DarkModeContext";

const AdSlot = ({ position, adConfig, isSuperAdmin }) => {
  const { isDarkMode } = useDarkMode();
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    if (adConfig?.enabled && adConfig?.script) {
      // Execute ad script when component mounts
      const executeScript = () => {
        try {
          // Create a temporary div to hold the script
          const tempDiv = document.createElement("div");
          tempDiv.innerHTML = adConfig.script;

          // Find and execute scripts
          const scripts = tempDiv.querySelectorAll("script");
          scripts.forEach((script) => {
            const newScript = document.createElement("script");
            if (script.src) {
              newScript.src = script.src;
            } else {
              newScript.textContent = script.textContent;
            }
            document.head.appendChild(newScript);
          });

          setScriptLoaded(true);
        } catch (error) {
          console.error("Error executing ad script:", error);
        }
      };

      executeScript();
    }
  }, [adConfig]);

  // Don't render anything if ads are disabled
  if (!adConfig?.enabled) {
    return null;
  }

  const isActive = adConfig?.enabled && adConfig?.script;

  return (
    <div
      style={{
        ...styles.adContainer(isDarkMode),
        ...(isSuperAdmin && isActive
          ? styles.superAdminHighlight(isDarkMode)
          : {}),
      }}
      data-position={position}
    >
      {adConfig?.script ? (
        <div
          dangerouslySetInnerHTML={{ __html: adConfig.script }}
          style={styles.adContent}
        />
      ) : (
        <div style={styles.placeholder(isDarkMode)}>
          <span style={styles.placeholderText(isDarkMode)}>Ad Space</span>
        </div>
      )}
    </div>
  );
};

const styles = {
  adContainer: (isDarkMode) => ({
    margin: "20px 0",
    padding: "16px",
    background: isDarkMode ? "#2a2a2a" : "#fff",
    borderRadius: "12px",
    border: `1px solid ${isDarkMode ? "#444" : "#f0f0f0"}`,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100px",
  }),
  superAdminHighlight: (isDarkMode) => ({
    border: "2px solid #ff6b6b",
    background: isDarkMode ? "#3a1a1a" : "#fff5f5",
  }),
  adContent: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
  },
  placeholder: (isDarkMode) => ({
    width: "100%",
    height: "100px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: isDarkMode ? "#3a3a3a" : "#f8f9fa",
    border: `2px dashed ${isDarkMode ? "#555" : "#dee2e6"}`,
    borderRadius: "8px",
  }),
  placeholderText: (isDarkMode) => ({
    color: isDarkMode ? "#aaa" : "#6c757d",
    fontSize: "14px",
    fontWeight: "500",
  }),
};

export default AdSlot;
