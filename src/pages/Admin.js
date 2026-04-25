import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Admin = () => {
  const navigate = useNavigate();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role") || "");

  const [type, setType] = useState("breakfast");
  const [allowedItems, setAllowedItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);

  const [adminList, setAdminList] = useState([]);
  const [newItemName, setNewItemName] = useState("");
  const [newItemUrl, setNewItemUrl] = useState("");
  const [selectedAdminId, setSelectedAdminId] = useState("");
  const [resetPasswordValue, setResetPasswordValue] = useState("");

  const [adConfig, setAdConfig] = useState({
    enabled: false,
    script: "",
    position: {
      betweenBreakfastLunch: true,
      betweenLunchDinner: true,
      bottomPage: true,
    },
  });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogin = async () => {
    const res = await fetch("https://menu-app-2le6.onrender.com/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role || "admin");
      setToken(data.token);
      setRole(data.role || "admin");
      toast.success("Logged in successfully");
    } else {
      toast.error(data.message || "Login failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken(null);
    setRole("");
    setAllowedItems([]);
    setSelectedItems([]);
    setAdminList([]);
  };

  const fetchMenu = useCallback(async () => {
    try {
      const res = await fetch(`https://menu-app-2le6.onrender.com/api/menu/${type}`);
      const data = await res.json();
      setAllowedItems(data.allowedItems || []);
      setSelectedItems(data.items || []);
    } catch (err) {
      console.error(err);
    }
  }, [type]);

  const fetchAdmins = useCallback(async () => {
    if (!token || role !== "superadmin") return;

    try {
      const res = await fetch("https://menu-app-2le6.onrender.com/api/admin/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setAdminList(data);
        if (data.length > 0 && !selectedAdminId) {
          setSelectedAdminId(data[0]._id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  }, [token, role, selectedAdminId]);

  const fetchAdConfig = useCallback(async () => {
    if (!token || role !== "superadmin") return;

    try {
      const res = await fetch("https://menu-app-2le6.onrender.com/api/ads/config");
      if (res.ok) {
        const data = await res.json();
        setAdConfig(data);
      }
    } catch (err) {
      console.error(err);
    }
  }, [token, role]);

  useEffect(() => {
    if (token) {
      fetchMenu();
      if (role === "superadmin") {
        fetchAdmins();
        fetchAdConfig();
      }
    }
  }, [token, role, type, fetchMenu, fetchAdmins, fetchAdConfig]);

  const handleCheckbox = (item) => {
    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.name === item.name);
      if (exists) {
        return prev.filter((i) => i.name !== item.name);
      }
      return [...prev, { name: item.name, imageUrl: item.imageUrl || "" }];
    });
  };

  const handleUpdate = async () => {
    try {
      const res = await fetch(`https://menu-app-2le6.onrender.com/api/menu/${type}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: selectedItems }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Menu updated ✅");
        navigate("/");
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (err) {
      toast.error("Unable to update menu");
      console.error(err);
    }
  };

  const handleAddMenuItem = async () => {
    if (!newItemName.trim()) {
      return toast.error("Enter an item name");
    }

    try {
      const res = await fetch(`https://menu-app-2le6.onrender.com/api/menu/${type}/item`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newItemName, imageUrl: newItemUrl }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Allowed item added ✅");
        setNewItemName("");
        setNewItemUrl("");
        setAllowedItems(data.allowedItems || []);
      } else {
        toast.error(data.message || "Unable to add item");
      }
    } catch (err) {
      toast.error("Unable to add item");
      console.error(err);
    }
  };

  const handleDeleteAllowedItem = async (itemId, itemName) => {
    try {
      const res = await fetch(
        `https://menu-app-2le6.onrender.com/api/menu/${type}/item/${itemId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = await res.json();
      if (res.ok) {
        toast.success("Menu item deleted ✅");
        setAllowedItems(data.allowedItems || []);
        setSelectedItems((prev) =>
          prev.filter((selected) => selected.name !== itemName),
        );
      } else {
        toast.error(data.message || "Unable to delete item");
      }
    } catch (err) {
      toast.error("Unable to delete item");
      console.error(err);
    }
  };

  const handleResetPassword = async () => {
    if (!selectedAdminId) {
      return toast.error("Select an admin");
    }
    if (!resetPasswordValue.trim()) {
      return toast.error("Enter the new password");
    }

    try {
      const res = await fetch(
        `https://menu-app-2le6.onrender.com/api/admin/reset-password/${selectedAdminId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ newPassword: resetPasswordValue }),
        },
      );

      const data = await res.json();
      if (res.ok) {
        toast.success("Password reset successfully");
        setResetPasswordValue("");
      } else {
        toast.error(data.message || "Unable to reset password");
      }
    } catch (err) {
      toast.error("Unable to reset password");
      console.error(err);
    }
  };

  const handleUpdateAdConfig = async () => {
    try {
      const res = await fetch("https://menu-app-2le6.onrender.com/api/ads/config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(adConfig),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Ad configuration updated ✅");
        setAdConfig(data);
      } else {
        toast.error(data.message || "Unable to update ad config");
      }
    } catch (err) {
      toast.error("Unable to update ad config");
      console.error(err);
    }
  };

  return (
    <div style={styles.container(isMobile)}>
      {!token ? (
        <>
          <h2 style={styles.title}>Admin Login</h2>

          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />

          <button onClick={handleLogin} style={styles.loginBtn}>
            Login
          </button>

          <button onClick={() => navigate("/")} style={styles.homeBtnLogin}>
            Home
          </button>
        </>
      ) : (
        <>
          <div style={styles.header}>
            <div>
              <h2 style={styles.title}>Admin Dashboard</h2>
              <p style={styles.subtitle}>
                Signed in as <strong>{role}</strong>
              </p>
            </div>
            <div style={styles.headerButtons}>
              <button onClick={() => navigate("/")} style={styles.homeBtn}>
                Home
              </button>
              <button onClick={handleLogout} style={styles.logoutBtn}>
                Logout
              </button>
            </div>
          </div>

          {role === "superadmin" && (
            <div style={styles.cardGroup}>
              <div style={styles.panelCard}>
                <h3 style={styles.cardTitle}>Add Allowed Menu Item</h3>
                <input
                  placeholder="Item name"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  style={styles.input}
                />
                <input
                  placeholder="Image URL"
                  value={newItemUrl}
                  onChange={(e) => setNewItemUrl(e.target.value)}
                  style={styles.input}
                />
                <button onClick={handleAddMenuItem} style={styles.actionBtn}>
                  Add Allowed Item
                </button>
              </div>

              <div style={styles.panelCard}>
                <h3 style={styles.cardTitle}>Reset Admin Password</h3>
                <select
                  value={selectedAdminId}
                  onChange={(e) => setSelectedAdminId(e.target.value)}
                  style={styles.select}
                >
                  <option value="">Select admin</option>
                  {adminList.map((admin) => (
                    <option key={admin._id} value={admin._id}>
                      {admin.email} — {admin.role}
                    </option>
                  ))}
                </select>
                <input
                  type="password"
                  placeholder="New password"
                  value={resetPasswordValue}
                  onChange={(e) => setResetPasswordValue(e.target.value)}
                  style={styles.input}
                />
                <button onClick={handleResetPassword} style={styles.actionBtn}>
                  Reset Password
                </button>
              </div>

              <div style={styles.panelCard}>
                <h3 style={styles.cardTitle}>Ad Management</h3>

                <div style={styles.toggleContainer}>
                  <label style={styles.toggleLabel}>
                    <div style={styles.toggleSwitchContainer}>
                      <input
                        type="checkbox"
                        checked={adConfig.enabled}
                        onChange={(e) =>
                          setAdConfig((prev) => ({
                            ...prev,
                            enabled: e.target.checked,
                          }))
                        }
                        style={styles.toggleInput}
                      />
                      <div
                        style={{
                          ...styles.toggleSwitch,
                          background: adConfig.enabled ? "#e23744" : "#ccc",
                        }}
                      >
                        <div
                          style={{
                            ...styles.toggleKnob,
                            transform: adConfig.enabled
                              ? "translateX(26px)"
                              : "translateX(2px)",
                          }}
                        ></div>
                      </div>
                    </div>
                    <span style={styles.toggleText}>
                      {adConfig.enabled ? "Ads Enabled" : "Ads Disabled"}
                    </span>
                  </label>
                </div>

                <textarea
                  placeholder="Paste your ad script here (Google AdSense, etc.)"
                  value={adConfig.script}
                  onChange={(e) =>
                    setAdConfig((prev) => ({
                      ...prev,
                      script: e.target.value,
                    }))
                  }
                  style={styles.textarea}
                  rows={6}
                />

                <div style={styles.positionToggles}>
                  <h4 style={styles.subTitle}>Ad Positions</h4>
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={adConfig.position?.betweenBreakfastLunch}
                      onChange={(e) =>
                        setAdConfig((prev) => ({
                          ...prev,
                          position: {
                            ...prev.position,
                            betweenBreakfastLunch: e.target.checked,
                          },
                        }))
                      }
                    />
                    Between Breakfast & Lunch
                  </label>
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={adConfig.position?.betweenLunchDinner}
                      onChange={(e) =>
                        setAdConfig((prev) => ({
                          ...prev,
                          position: {
                            ...prev.position,
                            betweenLunchDinner: e.target.checked,
                          },
                        }))
                      }
                    />
                    Between Lunch & Dinner
                  </label>
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={adConfig.position?.bottomPage}
                      onChange={(e) =>
                        setAdConfig((prev) => ({
                          ...prev,
                          position: {
                            ...prev.position,
                            bottomPage: e.target.checked,
                          },
                        }))
                      }
                    />
                    Bottom of Page
                  </label>
                </div>

                <button onClick={handleUpdateAdConfig} style={styles.actionBtn}>
                  Update Ad Settings
                </button>
              </div>
            </div>
          )}

          <div style={styles.panelCard}>
            <h3 style={styles.cardTitle}>Menu Selection</h3>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={styles.select}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
            </select>

            <div style={styles.grid(isMobile)}>
              {allowedItems.map((item) => {
                const itemId =
                  item._id?.toString() || item.id?.toString() || item.name;
                const isSelected = selectedItems.some(
                  (selected) => selected.name === item.name,
                );
                return (
                  <div key={itemId} style={styles.itemCard(isSelected)}>
                    <div style={styles.itemInner}>
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          style={styles.itemImage}
                        />
                      ) : (
                        <div style={styles.placeholder}>
                          {item.name.slice(0, 1)}
                        </div>
                      )}
                      <div>
                        <strong>{item.name}</strong>
                        <div style={styles.badge}>
                          {item.imageUrl ? "Image" : "No image"}
                        </div>
                      </div>
                    </div>

                    <div style={styles.itemActions}>
                      <label style={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleCheckbox(item)}
                          style={styles.checkbox}
                        />
                        Select
                      </label>

                      {role === "superadmin" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAllowedItem(itemId, item.name);
                          }}
                          style={styles.deleteBtn}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button onClick={handleUpdate} style={styles.updateBtn}>
              Save Daily Menu
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Admin;

const styles = {
  container: (isMobile) => ({
    padding: isMobile ? "15px" : "30px",
    maxWidth: "960px",
    margin: "30px auto",
    background: "#fff",
    borderRadius: "20px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
    fontFamily: "Arial, sans-serif",
  }),
  title: {
    margin: 0,
    fontSize: "28px",
    color: "#e23744",
  },
  subtitle: {
    marginTop: "8px",
    color: "#555",
    fontSize: "14px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "24px",
    flexWrap: "wrap",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    marginBottom: "12px",
    borderRadius: "14px",
    border: "1px solid #e0e0e0",
    fontSize: "14px",
  },
  select: {
    width: "100%",
    padding: "12px 14px",
    marginBottom: "12px",
    borderRadius: "14px",
    border: "1px solid #e0e0e0",
    fontSize: "14px",
  },
  loginBtn: {
    width: "100%",
    padding: "14px",
    borderRadius: "14px",
    border: "none",
    background: "#e23744",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  },
  logoutBtn: {
    padding: "12px 18px",
    borderRadius: "14px",
    border: "none",
    background: "#333",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  },
  homeBtn: {
    padding: "12px 18px",
    borderRadius: "14px",
    border: "2px solid #e23744",
    background: "#fff",
    color: "#e23744",
    fontWeight: "bold",
    cursor: "pointer",
  },
  homeBtnLogin: {
    width: "100%",
    padding: "12px",
    borderRadius: "14px",
    border: "2px solid #e23744",
    background: "#fff",
    color: "#e23744",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "10px",
  },
  headerButtons: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
  },
  panelCard: {
    background: "#fafafa",
    borderRadius: "20px",
    padding: "20px",
    marginBottom: "20px",
    border: "1px solid #f0f0f0",
  },
  cardTitle: {
    margin: "0 0 16px",
    fontSize: "18px",
    color: "#333",
  },
  actionBtn: {
    width: "100%",
    padding: "14px",
    borderRadius: "14px",
    border: "none",
    background: "#e23744",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  },
  updateBtn: {
    width: "100%",
    padding: "14px",
    borderRadius: "14px",
    border: "none",
    background: "#e23744",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "10px",
  },
  cardGroup: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
    marginBottom: "24px",
  },
  grid: (isMobile) => ({
    display: "grid",
    gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))",
    gap: "16px",
  }),
  itemCard: (selected) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px",
    borderRadius: "16px",
    border: selected ? "2px solid #e23744" : "1px solid #eee",
    background: selected ? "#fff4f4" : "#fff",
    cursor: "pointer",
  }),
  itemInner: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  itemImage: {
    width: "60px",
    height: "60px",
    objectFit: "cover",
    borderRadius: "16px",
  },
  placeholder: {
    width: "60px",
    height: "60px",
    borderRadius: "16px",
    background: "#e0e0e0",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "24px",
  },
  badge: {
    marginTop: "6px",
    fontSize: "12px",
    color: "#666",
  },
  itemActions: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    color: "#333",
    cursor: "pointer",
  },
  deleteBtn: {
    padding: "8px 12px",
    borderRadius: "12px",
    border: "none",
    background: "#ff5c5c",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  },
  toggleContainer: {
    marginBottom: "16px",
  },
  toggleLabel: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
  },
  toggleSwitchContainer: {
    position: "relative",
  },
  toggleInput: {
    position: "absolute",
    opacity: 0,
    width: 0,
    height: 0,
  },
  toggleSwitch: {
    width: "50px",
    height: "24px",
    borderRadius: "24px",
    transition: "background 0.3s",
    position: "relative",
  },
  toggleKnob: {
    width: "20px",
    height: "20px",
    background: "#fff",
    borderRadius: "50%",
    position: "absolute",
    top: "2px",
    transition: "transform 0.3s",
    boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
  },
  toggleText: {
    fontSize: "14px",
    fontWeight: "500",
    color: "#333",
  },
  textarea: {
    width: "100%",
    padding: "12px 14px",
    marginBottom: "16px",
    borderRadius: "14px",
    border: "1px solid #e0e0e0",
    fontSize: "14px",
    fontFamily: "monospace",
    resize: "vertical",
  },
  positionToggles: {
    marginBottom: "16px",
  },
  subTitle: {
    margin: "0 0 12px",
    fontSize: "16px",
    color: "#555",
  },
  checkbox: {
    width: "18px",
    height: "18px",
  },
};
