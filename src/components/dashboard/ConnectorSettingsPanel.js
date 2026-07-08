import React from "react";
import { IoArrowForward, IoLinkOutline } from "react-icons/io5";
import { Link } from "react-router-dom";

const ConnectorSettingsPanel = ({ connectors = [] }) => {
  const activeCount = connectors.filter(
    (connector) => connector.status === "ACTIVE"
  ).length;

  return (
    <section className="connector-settings-panel">
      <div className="connector-settings-summary compact">
        <span>
          <IoLinkOutline />
          Connectors for private links
        </span>
        <div className="connector-summary-actions">
          <strong>{activeCount}</strong>
          <Link className="connector-manage-link" to="/connectors">
            Manage
            <IoArrowForward />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ConnectorSettingsPanel;
