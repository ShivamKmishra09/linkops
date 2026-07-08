import React from "react";
import { IoSearch, IoAdd, IoBookmarkOutline } from "react-icons/io5";

const DashboardHeader = ({
  searchQuery,
  onSearchChange,
  onCreateLink,
  onOpenCaptureSetup,
  totalLinks,
  selectedCollection,
}) => {
  const getHeaderTitle = () => {
    if (selectedCollection === "all") {
      return "Meesho LinkOps Hub";
    }
    return "Collection Links";
  };

  return (
    <div className="dashboard-header">
      <div className="dashboard-heading-group">
        <span className="hero-kicker">Built for Meesho employees</span>
        <div className="header-left">
          <h2 className="dashboard-title">
            {getHeaderTitle()}
            <span className="link-count">({totalLinks})</span>
          </h2>
          <p className="dashboard-subtitle">
            Search, verify, organize, and track SOPs, dashboards, launch links,
            and issue playbooks.
          </p>
        </div>
      </div>
      <div className="header-right">
        <div className="search-container">
          <IoSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search SOPs, dashboards, campaigns..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="search-input"
          />
        </div>
        <button
          type="button"
          onClick={onOpenCaptureSetup}
          className="capture-setup-btn"
          title="Install one-click browser capture"
        >
          <IoBookmarkOutline />
          Browser Capture
        </button>
        <button
          type="button"
          onClick={onCreateLink}
          className="create-link-btn"
          title="Add a Meesho work link"
        >
          <IoAdd />
          Add Work Link
        </button>
      </div>
    </div>
  );
};

export default DashboardHeader;
