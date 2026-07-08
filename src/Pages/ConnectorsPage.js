import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  IoArrowBack,
  IoChevronDown,
  IoCloudDoneOutline,
  IoDocumentTextOutline,
  IoLogoGithub,
  IoLogoGoogle,
  IoRefresh,
  IoShieldCheckmarkOutline,
  IoTrashOutline,
} from "react-icons/io5";
import "./ConnectorsPage.css";

const PROVIDERS = {
  ATLASSIAN: "ATLASSIAN",
  GITHUB: "GITHUB",
  GOOGLE: "GOOGLE",
};

const providerLabels = {
  ATLASSIAN: "Atlassian",
  GITHUB: "GitHub",
  GOOGLE: "Google Docs & Drive",
};

const ConnectorsPage = () => {
  const [userId, setUserId] = useState("");
  const [connectors, setConnectors] = useState([]);
  const [activeSection, setActiveSection] = useState(PROVIDERS.ATLASSIAN);
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busyAction, setBusyAction] = useState("");
  const [formData, setFormData] = useState({
    siteUrl: "https://meesho.atlassian.net",
    email: "",
    apiToken: "",
    githubToken: "",
  });

  const token = useMemo(() => localStorage.getItem("jwtToken"), []);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const getConnectorErrorMessage = (error, fallbackMessage) => {
    if (error.response?.status === 404) {
      return "Connector route not found on the live backend. Restart backend and frontend so the connector routes are loaded.";
    }

    if (typeof error.response?.data === "string") {
      return fallbackMessage;
    }

    return error.response?.data?.message || fallbackMessage;
  };

  const getUserIdFromToken = useCallback(() => {
    if (!token) return "";
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.userId || payload.sub || payload.id || "";
    } catch {
      return "";
    }
  }, [token]);

  const fetchConnectors = useCallback(
    async (targetUserId) => {
      if (!targetUserId || !token) return;

      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/loggedin/${targetUserId}/connectors`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setConnectors(response.data.connectors || []);
      }
    },
    [token]
  );

  useEffect(() => {
    const authenticateAndLoad = async () => {
      try {
        if (!token) throw new Error("Missing token");

        await axios.get(`${process.env.REACT_APP_BACKEND_URL}/authenticate`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const decodedUserId = getUserIdFromToken();
        if (!decodedUserId) throw new Error("Missing user id");

        setUserId(decodedUserId);
        await fetchConnectors(decodedUserId);
      } catch (error) {
        console.error("Connector page authentication failed:", error);
        window.location.href = "/login";
      } finally {
        setIsLoading(false);
      }
    };

    authenticateAndLoad();
  }, [fetchConnectors, getUserIdFromToken, token]);

  const upsertConnector = (connector) => {
    setConnectors((prev) => {
      const exists = prev.some((item) => item._id === connector._id);
      return exists
        ? prev.map((item) => (item._id === connector._id ? connector : item))
        : [connector, ...prev];
    });
  };

  const saveAtlassianConnector = async () => {
    setBusyAction(PROVIDERS.ATLASSIAN);
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/loggedin/${userId}/connectors/atlassian`,
        {
          siteUrl: formData.siteUrl,
          email: formData.email,
          apiToken: formData.apiToken,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        upsertConnector(response.data.connector);
        setFormData((prev) => ({ ...prev, apiToken: "" }));
        showToast("Atlassian connector saved");
      }
    } catch (error) {
      console.error("Failed to save Atlassian connector:", error);
      showToast(
        getConnectorErrorMessage(error, "Could not save Atlassian connector"),
        "error"
      );
    } finally {
      setBusyAction("");
    }
  };

  const saveGitHubConnector = async () => {
    setBusyAction(PROVIDERS.GITHUB);
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/loggedin/${userId}/connectors/github`,
        { token: formData.githubToken },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        upsertConnector(response.data.connector);
        setFormData((prev) => ({ ...prev, githubToken: "" }));
        showToast("GitHub connector saved");
      }
    } catch (error) {
      console.error("Failed to save GitHub connector:", error);
      showToast(
        getConnectorErrorMessage(error, "Could not save GitHub connector"),
        "error"
      );
    } finally {
      setBusyAction("");
    }
  };

  const connectGoogle = async () => {
    setBusyAction(PROVIDERS.GOOGLE);
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/loggedin/${userId}/connectors/google/start`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.authUrl) {
        window.location.href = response.data.authUrl;
      }
    } catch (error) {
      console.error("Failed to start Google connector:", error);
      showToast(
        getConnectorErrorMessage(
          error,
          "Could not start Google connector. Check backend OAuth env config."
        ),
        "error"
      );
      setBusyAction("");
    }
  };

  const deleteConnector = async (connectorId) => {
    setBusyAction(connectorId);
    try {
      await axios.delete(
        `${process.env.REACT_APP_BACKEND_URL}/loggedin/${userId}/connectors/${connectorId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setConnectors((prev) =>
        prev.filter((connector) => connector._id !== connectorId)
      );
      showToast("Connector deleted");
    } catch (error) {
      console.error("Failed to delete connector:", error);
      showToast("Could not delete connector", "error");
    } finally {
      setBusyAction("");
    }
  };

  const refreshConnectors = async () => {
    setBusyAction("refresh");
    try {
      await fetchConnectors(userId);
      showToast("Connector status refreshed");
    } catch (error) {
      console.error("Failed to refresh connectors:", error);
      showToast("Could not refresh connectors", "error");
    } finally {
      setBusyAction("");
    }
  };

  const getConnector = (provider) =>
    connectors.find((connector) => connector.provider === provider);

  const activeCount = connectors.filter(
    (connector) => connector.status === "ACTIVE"
  ).length;

  const providerSections = [
    {
      provider: PROVIDERS.ATLASSIAN,
      title: "Atlassian",
      icon: <IoDocumentTextOutline />,
      summary: "Confluence pages, space overviews, and Jira issues.",
      body: (
        <div className="connector-form-stack">
          <label>
            <span>Site URL</span>
            <input
              type="url"
              value={formData.siteUrl}
              onChange={(event) =>
                setFormData({ ...formData, siteUrl: event.target.value })
              }
              placeholder="https://meesho.atlassian.net"
            />
          </label>
          <label>
            <span>Atlassian email</span>
            <input
              type="email"
              value={formData.email}
              onChange={(event) =>
                setFormData({ ...formData, email: event.target.value })
              }
              placeholder="name@meesho.com"
            />
          </label>
          <label>
            <span>API token</span>
            <input
              type="password"
              value={formData.apiToken}
              onChange={(event) =>
                setFormData({ ...formData, apiToken: event.target.value })
              }
              placeholder="Paste Atlassian API token"
            />
          </label>
          <button
            type="button"
            className="connector-primary-btn"
            disabled={busyAction === PROVIDERS.ATLASSIAN}
            onClick={saveAtlassianConnector}
          >
            {busyAction === PROVIDERS.ATLASSIAN ? "Saving..." : "Save Atlassian"}
          </button>
        </div>
      ),
    },
    {
      provider: PROVIDERS.GITHUB,
      title: "GitHub",
      icon: <IoLogoGithub />,
      summary: "Repositories, issues, pull requests, files, and directories.",
      body: (
        <div className="connector-form-stack">
          <label>
            <span>Personal access token</span>
            <input
              type="password"
              value={formData.githubToken}
              onChange={(event) =>
                setFormData({ ...formData, githubToken: event.target.value })
              }
              placeholder="Fine-grained or classic token"
            />
          </label>
          <div className="connector-note">
            For SAML-protected organizations, authorize the token from GitHub
            token settings after creating it.
          </div>
          <button
            type="button"
            className="connector-primary-btn"
            disabled={busyAction === PROVIDERS.GITHUB}
            onClick={saveGitHubConnector}
          >
            {busyAction === PROVIDERS.GITHUB ? "Saving..." : "Save GitHub"}
          </button>
        </div>
      ),
    },
    {
      provider: PROVIDERS.GOOGLE,
      title: "Google Docs & Drive",
      icon: <IoLogoGoogle />,
      summary: "Docs, Sheets, Slides, and Drive file URLs.",
      body: (
        <div className="connector-action-stack">
          <p>
            The app owner configures one OAuth client. Employees only click this
            button and consent to Docs/Drive read access.
          </p>
          <button
            type="button"
            className="connector-primary-btn"
            disabled={busyAction === PROVIDERS.GOOGLE}
            onClick={connectGoogle}
          >
            {busyAction === PROVIDERS.GOOGLE
              ? "Opening Google..."
              : "Connect Google Drive"}
          </button>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <main className="connectors-page">
        <div className="connectors-shell">
          <p className="connectors-loading">Loading connectors...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="connectors-page">
      {toast && <div className={`connector-toast ${toast.type}`}>{toast.message}</div>}

      <div className="connectors-shell">
        <header className="connectors-hero">
          <div>
            <Link className="connectors-back-link" to="/home">
              <IoArrowBack />
              Dashboard
            </Link>
            <p className="connectors-eyebrow">Private Link Intelligence</p>
            <h1>Connectors</h1>
            <p>
              Configure official API access once so Linkly can analyze private
              work links without asking users to paste page content.
            </p>
          </div>
          <div className="connectors-health">
            <span>Active connectors</span>
            <strong>{activeCount}</strong>
            <button
              type="button"
              className="connector-refresh-btn"
              onClick={refreshConnectors}
              disabled={busyAction === "refresh"}
            >
              <IoRefresh />
              Refresh
            </button>
          </div>
        </header>

        <section className="connected-overview">
          <div className="overview-heading">
            <IoCloudDoneOutline />
            <span>Connected services</span>
          </div>
          {connectors.length === 0 ? (
            <p className="empty-connectors">
              No connectors are configured yet. Open a service below to add one.
            </p>
          ) : (
            <div className="connector-status-grid">
              {connectors.map((connector) => (
                <div className="connector-status-card" key={connector._id}>
                  <div>
                    <strong>
                      {providerLabels[connector.provider] || connector.provider}
                    </strong>
                    <span>{connector.hostname}</span>
                    {connector.lastError && <small>{connector.lastError}</small>}
                  </div>
                  <div className="connector-card-actions">
                    <span
                      className={`status-pill ${connector.status.toLowerCase()}`}
                    >
                      {connector.status.toLowerCase()}
                    </span>
                    <button
                      type="button"
                      className="connector-delete-btn"
                      title="Delete connector"
                      disabled={busyAction === connector._id}
                      onClick={() => deleteConnector(connector._id)}
                    >
                      <IoTrashOutline />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="connector-accordion">
          {providerSections.map((section) => {
            const isOpen = activeSection === section.provider;
            const existing = getConnector(section.provider);

            return (
              <article
                className={`provider-section ${isOpen ? "open" : ""}`}
                key={section.provider}
              >
                <button
                  type="button"
                  className="provider-section-toggle"
                  onClick={() =>
                    setActiveSection(isOpen ? "" : section.provider)
                  }
                >
                  <span className="provider-icon">{section.icon}</span>
                  <span className="provider-copy">
                    <strong>{section.title}</strong>
                    <small>{section.summary}</small>
                  </span>
                  {existing && (
                    <span
                      className={`status-pill ${existing.status.toLowerCase()}`}
                    >
                      <IoShieldCheckmarkOutline />
                      {existing.status.toLowerCase()}
                    </span>
                  )}
                  <IoChevronDown className="provider-chevron" />
                </button>

                {isOpen && (
                  <div className="provider-section-body">{section.body}</div>
                )}
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
};

export default ConnectorsPage;
