import React from "react";

const AccessRequestsPanel = ({ requests, onDecision }) => {
  const pending = requests.filter((request) => request.status === "PENDING");

  if (pending.length === 0) return null;

  return (
    <section className="access-requests-panel">
      <div className="access-requests-heading">
        <span className="panel-label">Access requests</span>
        <strong>{pending.length} pending</strong>
      </div>
      <div className="access-request-list">
        {pending.map((request) => (
          <article key={request._id} className="access-request-item">
            <div>
              <strong>
                {request.requester?.username ||
                  request.requester?.email ||
                  "A teammate"}
              </strong>
              <span>wants access to a private {request.resourceType}</span>
            </div>
            <div className="access-request-actions">
              <button onClick={() => onDecision(request._id, "APPROVED")}>
                Approve
              </button>
              <button
                className="reject-access-btn"
                onClick={() => onDecision(request._id, "REJECTED")}
              >
                Reject
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default AccessRequestsPanel;
