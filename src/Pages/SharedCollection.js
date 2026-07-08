import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { IoOpenOutline } from "react-icons/io5";

const SharedCollection = () => {
  const { collectionId } = useParams();
  const [collection, setCollection] = useState(null);
  const [requiresApproval, setRequiresApproval] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const fetchCollection = async () => {
      try {
        const token = localStorage.getItem("jwtToken");
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/shared/collections/${collectionId}`,
          token
            ? { headers: { Authorization: `Bearer ${token}` } }
            : undefined
        );

        if (response.data.success) {
          setCollection(response.data.collection);
        } else if (response.data.requiresApproval) {
          setRequiresApproval(true);
          setCollection(response.data.collection);
          setStatusMessage(response.data.message);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "This shared collection is unavailable."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchCollection();
  }, [collectionId]);

  if (isLoading) {
    return (
      <main className="shared-page">
        <div className="shared-state">Loading shared collection...</div>
      </main>
    );
  }

  const requestAccess = async () => {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/access/collection/${collectionId}/request`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStatusMessage("Access request sent. The owner can approve it from their dashboard.");
    } catch (err) {
      setStatusMessage(err.response?.data?.message || "Failed to request access.");
    }
  };

  const importCollection = async () => {
    const token = localStorage.getItem("jwtToken");
    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.userId || payload.sub || payload.id;
      await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/loggedin/${userId}/shared/collections/${collectionId}/import`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStatusMessage("Collection added to your workspace.");
    } catch (err) {
      setStatusMessage(err.response?.data?.message || "Failed to import collection.");
    }
  };

  if (error) {
    return (
      <main className="shared-page">
        <div className="shared-state error-state">{error}</div>
      </main>
    );
  }

  return (
    <main className="shared-page">
      <section className="shared-header">
        <span className="eyebrow">Shared LinkOps collection</span>
        <h1>{collection.name}</h1>
        {requiresApproval ? (
          <>
            <p>{statusMessage}</p>
            <button className="primary-action inline-action" onClick={requestAccess}>
              Request access
            </button>
          </>
        ) : (
          <>
            <p>
              {collection.links?.length || 0} shared work link
              {collection.links?.length === 1 ? "" : "s"}
            </p>
            <button className="primary-action inline-action" onClick={importCollection}>
              Add collection to my workspace
            </button>
            {statusMessage && <p className="shared-status">{statusMessage}</p>}
          </>
        )}
      </section>

      {!requiresApproval && <section className="shared-link-list">
        {collection.links?.length ? (
          collection.links.map((link) => (
            <article key={link._id} className="shared-link-row">
              <div>
                <a
                  href={link.longUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shared-link-title"
                >
                  {link.aiSummary || link.longUrl}
                </a>
                <span>{link.longUrl}</span>
              </div>
              <a
                href={link.longUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shared-open-link"
                title="Open link"
              >
                <IoOpenOutline />
              </a>
            </article>
          ))
        ) : (
          <div className="shared-state">No links have been added yet.</div>
        )}
      </section>}
    </main>
  );
};

export default SharedCollection;
