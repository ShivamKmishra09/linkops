import React from "react";
import { LuLogOut, LuPlug, LuSearch } from "react-icons/lu";
import { BiUserCircle } from "react-icons/bi";
import axios from "axios";

function Navbar({ user }) {
  const redirect_home = () => {
    try {
      window.location.href = "/";
    } catch (err) {
      console.log(err);
    }
  };
  const redirect_logout = async () => {
    const token = localStorage.getItem("jwtToken");
    try {
      if (token) {
        await axios.post(
          `${process.env.REACT_APP_BACKEND_URL}/logout`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          }
        );
      }
    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      localStorage.removeItem("jwtToken");
      window.location.href = "/";
    }
  };

  const displayName = user?.name || user?.email || "User";

  return (
    <div className="navbar">
      <div
        className="brand-mark"
        onClick={redirect_home}
        style={{ cursor: "pointer" }}
      >
        <span>Linkly</span>
        <small>LinkOps</small>
      </div>
      <div className="navbar-buttons">
        <button
          className="navbar-button subtle"
          type="button"
          onClick={() => {
            window.location.href = "/search";
          }}
        >
          Search <LuSearch />
        </button>
        <button
          className="navbar-button subtle"
          type="button"
          onClick={() => {
            window.location.href = "/connectors";
          }}
        >
          Connectors <LuPlug />
        </button>
        <div className="navbar-user-chip" title={user?.email || displayName}>
          <BiUserCircle />
          <span>{displayName}</span>
        </div>
        <button className="navbar-button" id="login" onClick={redirect_logout}>
          Logout <LuLogOut />
        </button>
      </div>
    </div>
  );
}

export default Navbar;
