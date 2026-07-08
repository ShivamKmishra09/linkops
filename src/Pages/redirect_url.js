import React, { useEffect, useMemo, useState } from "react";
import { FaSpinner } from "react-icons/fa";
import axios from "axios";

const Redirect_URL = () => {
  const [state, setState] = useState("loading");
  const [message, setMessage] = useState("");

  const webId = useMemo(() => {
    const currentUrl = window.location.href;
    return currentUrl.substring(
      currentUrl.indexOf("linkly/") + "linkly/".length
    );
  }, []);

  useEffect(() => {
    const resolveLink = async () => {
      if (!webId) {
        setState("error");
        setMessage("Could not extract a valid short link.");
        return;
      }

      try {
        const token = localStorage.getItem("jwtToken");
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/linkly/${webId}/resolve`,
          token
            ? { headers: { Authorization: `Bearer ${token}` } }
            : undefined
        );

        if (response.data.success && response.data.longUrl) {
          window.location.href = response.data.longUrl;
          return;
        }

        if (response.data.requiresApproval) {
          setState("needs-access");
          setMessage(response.data.message);
          return;
        }

        setState("error");
        setMessage(response.data.message || "Unable to open this link.");
      } catch (error) {
        setState("error");
        setMessage(error.response?.data?.message || "Unable to open this link.");
      }
    };

    resolveLink();
  }, [webId]);

  const requestAccess = async () => {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/access/link/${webId}/request`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setState("requested");
      setMessage("Access request sent. You can open this link after approval.");
    } catch (error) {
      setState("error");
      setMessage(error.response?.data?.message || "Failed to request access.");
    }
  };

  if (state === "loading") {
    return (
      <main className="shared-page">
        <div className="shared-state">
          <FaSpinner className="loading-spinner" /> Redirecting...
        </div>
      </main>
    );
  }

  return (
    <main className="shared-page">
      <section className="shared-header">
        <span className="eyebrow">Private short link</span>
        <h1>{state === "requested" ? "Request sent" : "Access required"}</h1>
        <p>{message}</p>
        {state === "needs-access" && (
          <button className="primary-action inline-action" onClick={requestAccess}>
            Request access
          </button>
        )}
      </section>
    </main>
  );
};

export default Redirect_URL;
