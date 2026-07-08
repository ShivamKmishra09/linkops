import React, { useMemo, useState } from "react";
import {
  IoCheckmarkCircle,
  IoClose,
  IoDocumentTextOutline,
  IoFolderOpenOutline,
  IoLinkOutline,
} from "react-icons/io5";

const CreateLinkModal = ({
  isOpen,
  onClose,
  onSave,
  isSubmitting,
  collections = [],
}) => {
  const [formData, setFormData] = useState({
    longUrl: "",
    customShortId: "",
    useCustomId: false,
    collectionIds: [],
    usePrivateSnapshot: false,
    analysisSnapshotText: "",
  });

  const userCollections = useMemo(
    () => collections.filter((collection) => !collection.isSystem),
    [collections]
  );

  const toggleCollection = (collectionId) => {
    setFormData((prev) => {
      const exists = prev.collectionIds.includes(collectionId);
      return {
        ...prev,
        collectionIds: exists
          ? prev.collectionIds.filter((id) => id !== collectionId)
          : [...prev.collectionIds, collectionId],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.longUrl.trim()) {
      alert("Please enter a URL");
      return;
    }

    try {
      new URL(formData.longUrl);
    } catch {
      alert("Please enter a valid URL (including http:// or https://)");
      return;
    }

    const linkData = {
      longUrl: formData.longUrl.trim(),
      collectionIds: formData.collectionIds,
      ...(formData.usePrivateSnapshot &&
        formData.analysisSnapshotText.trim() && {
          analysisSnapshotText: formData.analysisSnapshotText.trim(),
        }),
      ...(formData.useCustomId && formData.customShortId.trim() && {
        customShortId: formData.customShortId.trim(),
      }),
    };

    if (
      formData.usePrivateSnapshot &&
      formData.analysisSnapshotText.trim().length < 100
    ) {
      alert("Paste at least 100 characters of page content for private analysis.");
      return;
    }

    onSave(linkData);
  };

  const handleClose = () => {
    setFormData({
      longUrl: "",
      customShortId: "",
      useCustomId: false,
      collectionIds: [],
      usePrivateSnapshot: false,
      analysisSnapshotText: "",
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content create-link-modal refined-link-modal">
        <div className="modal-header refined-modal-header">
          <div>
            <span className="modal-kicker">LinkOps</span>
            <h2>Add Work Link</h2>
          </div>
          <button onClick={handleClose} className="close-button" type="button">
            <IoClose />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body refined-modal-body">
          <section className="link-modal-section primary-link-section">
            <div className="form-group">
              <label htmlFor="longUrl" className="form-label">
                Work URL
              </label>
              <div className="url-input-shell">
                <IoLinkOutline />
                <input
                  type="url"
                  id="longUrl"
                  value={formData.longUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, longUrl: e.target.value })
                  }
                  placeholder="https://meesho.atlassian.net/wiki/spaces/..."
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="modal-grid-row">
              <label className="compact-toggle">
                <input
                  type="checkbox"
                  checked={formData.useCustomId}
                  onChange={(e) =>
                    setFormData({ ...formData, useCustomId: e.target.checked })
                  }
                />
                <span>Readable short ID</span>
              </label>
              {formData.useCustomId && (
                <input
                  type="text"
                  value={formData.customShortId}
                  onChange={(e) =>
                    setFormData({ ...formData, customShortId: e.target.value })
                  }
                  placeholder="seller-return-sop"
                  className="form-input custom-id-input"
                  pattern="[a-zA-Z0-9-_]+"
                  title="Only letters, numbers, hyphens, and underscores allowed"
                />
              )}
            </div>
          </section>

          <section className="link-modal-section collection-picker-panel">
            <div className="collection-panel-header">
              <div className="collection-title-group">
                <span className="collection-panel-icon">
                  <IoFolderOpenOutline />
                </span>
                <div>
                  <h3>Add to collections</h3>
                  <p>Choose where teammates will find this link later.</p>
                </div>
              </div>
              <span className="selected-count-pill">
                {formData.collectionIds.length} selected
              </span>
            </div>

            {userCollections.length > 0 ? (
              <div className="create-link-collections">
                {userCollections.map((collection) => (
                  <button
                    type="button"
                    key={collection._id}
                    className={`collection-chip ${
                      formData.collectionIds.includes(collection._id)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => toggleCollection(collection._id)}
                  >
                    <span>{collection.name}</span>
                    {formData.collectionIds.includes(collection._id) && (
                      <IoCheckmarkCircle />
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-picker-note">
                No collections yet. You can add this link first and organize it later.
              </div>
            )}
          </section>

          <section className="link-modal-section snapshot-picker-panel">
            <div className="collection-panel-header">
              <div className="collection-title-group">
                <span className="collection-panel-icon snapshot-panel-icon">
                  <IoDocumentTextOutline />
                </span>
                <div>
                  <h3>Private page snapshot</h3>
                  <p>
                    Optional. Paste readable content from your already logged-in
                    browser for private docs and dashboards.
                  </p>
                </div>
              </div>
              <label className="auth-toggle">
                <input
                  type="checkbox"
                  checked={formData.usePrivateSnapshot}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      usePrivateSnapshot: e.target.checked,
                    })
                  }
                />
                <span>Use pasted content</span>
              </label>
            </div>

            {formData.usePrivateSnapshot && (
              <div className="snapshot-input-wrap">
                <textarea
                  value={formData.analysisSnapshotText}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      analysisSnapshotText: e.target.value,
                    })
                  }
                  maxLength={200000}
                  placeholder="Open the private page in your normal logged-in browser, select the useful content, copy it, and paste it here..."
                  className="snapshot-textarea"
                />
                <div className="snapshot-helper-row">
                  <span>
                    {formData.analysisSnapshotText.trim().length} / 200000
                    characters
                  </span>
                  <span>
                    No cookies, passwords, or browser session data are stored.
                  </span>
                </div>
              </div>
            )}
          </section>

          <div className="form-actions refined-form-actions">
            <button
              type="button"
              onClick={handleClose}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Adding..." : "Add Link"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateLinkModal;
