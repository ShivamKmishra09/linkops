import React, { useState } from "react";
import { IoLockClosedOutline, IoTrashOutline } from "react-icons/io5";

const AuthProfilesPanel = ({
  profiles = [],
  pendingAuthCapture = null,
  onStartCapture,
  onCompleteCapture,
  onCancelCapture,
  onDeleteProfile,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loginUrl, setLoginUrl] = useState("");
  const [name, setName] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const handleStart = async () => {
    if (!loginUrl.trim()) {
      alert("Enter the private docs/dashboard URL you want to authenticate.");
      return;
    }

    setIsBusy(true);
    try {
      await onStartCapture({
        loginUrl: loginUrl.trim(),
        name: name.trim(),
      });
    } catch (error) {
      console.error("Auth profile connect failed:", error);
    } finally {
      setIsBusy(false);
    }
  };

  const handleComplete = async () => {
    if (!pendingAuthCapture?.sessionId) return;
    setIsBusy(true);
    try {
      await onCompleteCapture(pendingAuthCapture.sessionId);
      setLoginUrl("");
      setName("");
    } catch (error) {
      console.error("Auth profile save failed:", error);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <section className="auth-profiles-panel">
      <button
        type="button"
        className="auth-profiles-summary"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span>
          <IoLockClosedOutline />
          Authenticated analysis profiles
        </span>
        <strong>{profiles.length}</strong>
      </button>

      {isOpen && (
        <div className="auth-profiles-content">
          <div className="auth-profile-connect-row">
            <input
              type="url"
              value={loginUrl}
              onChange={(event) => setLoginUrl(event.target.value)}
              placeholder="https://meesho.atlassian.net/wiki/..."
            />
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Profile name"
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleStart}
              disabled={isBusy || Boolean(pendingAuthCapture)}
            >
              Connect
            </button>
          </div>

          {pendingAuthCapture && (
            <div className="pending-auth-capture dashboard-pending-auth">
              <div>
                <strong>Browser login is in progress</strong>
                <span>
                  Finish login for {pendingAuthCapture.hostname}, then save it.
                </span>
              </div>
              <div className="pending-auth-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={isBusy}
                  onClick={() => onCancelCapture(pendingAuthCapture.sessionId)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={isBusy}
                  onClick={handleComplete}
                >
                  Save profile
                </button>
              </div>
            </div>
          )}

          <div className="auth-profile-list">
            {profiles.length === 0 ? (
              <p>No profiles yet. Connect one for private docs or dashboards.</p>
            ) : (
              profiles.map((profile) => (
                <div className="auth-profile-row" key={profile._id}>
                  <span>
                    <strong>{profile.name}</strong>
                    <small>
                      {profile.hostname} · {profile.status.toLowerCase()}
                    </small>
                  </span>
                  <button
                    type="button"
                    className="icon-danger-btn"
                    title="Delete auth profile"
                    onClick={() => onDeleteProfile(profile._id)}
                  >
                    <IoTrashOutline />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default AuthProfilesPanel;
