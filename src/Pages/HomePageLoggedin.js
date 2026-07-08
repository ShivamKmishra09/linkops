import React, { useEffect } from "react";
import DashboardLoginned from "../components/Dashboard_Loginned";
import axios from "axios";

const HomePageLoggedin = () => {
  useEffect(() => {
    const authenticateUser = async () => {
      try {
        const token = localStorage.getItem("jwtToken");
        if (!token) throw new Error("No token found");

        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/authenticate`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 200) {
          return;
        } else {
          throw new Error("Not authenticated");
        }
      } catch (err) {
        console.log(err);
        window.location.href = "/login";
      }
    };
    authenticateUser();
  }, []);
  return (
    <main className="workspace-page">
      <DashboardLoginned refresh />
    </main>
  );
};

export default HomePageLoggedin;
