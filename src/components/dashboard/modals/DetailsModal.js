import React, { useMemo, useState } from "react";
import {
  IoAlbums,
  IoBriefcaseOutline,
  IoCalendarClearOutline,
  IoCheckmarkCircleOutline,
  IoClose,
  IoCopyOutline,
  IoDocumentTextOutline,
  IoInformationCircleOutline,
  IoLinkOutline,
  IoOpenOutline,
  IoPeopleOutline,
  IoPulseOutline,
  IoTimeOutline,
  IoWarningOutline,
} from "react-icons/io5";

const DetailsModal = ({
  isOpen,
  link,
  asset,
  relatedAssets = [],
  collections = [],
  onClose,
}) => {
  const [copied, setCopied] = useState("");

  const collectionNames = useMemo(() => {
    const namesById = new Map(
      collections.map((collection) => [String(collection._id), collection.name])
    );

    return (link?.collections || []).map((collection) => {
      const id =
        typeof collection === "object"
          ? String(collection._id || collection.id)
          : String(collection);
      return namesById.get(id) || collection?.name || "Collection";
    });
  }, [collections, link]);

  if (!isOpen || !link) return null;

  const shortUrl = `${process.env.REACT_APP_FRONTEND_URL}/linkly/${link.shortId}`;
  const classification = normalizeClassification(link.aiClassification);
  const status = asset?.analysisStatus || link.analysisStatus || "PENDING";
  const sourceHost = asset?.sourceApp ? formatAssetLabel(asset.sourceApp) : getHostname(link.longUrl);
  const createdAt = formatDate(link.createdAt);
  const updatedAt = formatDate(asset?.updatedAt || link.updatedAt);
  const detailsStatus = getDetailsStatus(status);
  const inputMode = getInputModeLabel(link.analysisInputMode);
  const employeeBrief = asset?.employeeBrief || {};
  const assetTitle =
    asset?.title || classification.category || "Work Link Details";
  const summary =
    employeeBrief.whatThisIs || link.aiSummary || detailsStatus.helper;
  const assetType = asset?.assetType
    ? formatAssetLabel(asset.assetType)
    : classification.category || "Other";
  const confidence = asset?.reliability?.confidence || classification.confidence;
  const allTags = asset?.tags?.length ? asset.tags : link.aiTags || [];

  const copyValue = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.clearTimeout(copyValue.timeoutId);
      copyValue.timeoutId = window.setTimeout(() => setCopied(""), 1800);
    } catch (error) {
      console.error("Failed to copy link detail:", error);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content details-modal work-link-details-modal">
        <div className="work-detail-header">
          <div>
            <span className="work-detail-eyebrow">Work Link Profile</span>
            <h2>{assetTitle}</h2>
            <p>{summary}</p>
          </div>
          <button onClick={onClose} className="close-button" title="Close">
            <IoClose />
          </button>
        </div>

        <div className="work-detail-status-row">
          <span className={`work-status-pill ${detailsStatus.className}`}>
            {detailsStatus.icon}
            {detailsStatus.label}
          </span>
          <span className="source-pill">
            <IoBriefcaseOutline />
            {sourceHost}
          </span>
          <span className="source-pill">
            <IoPulseOutline />
            {link.viewerCount || 0} views
          </span>
        </div>

        <div className="work-detail-body">
          <section className="work-detail-section primary">
            <div className="section-heading">
              <IoDocumentTextOutline />
              <span>Employee Brief</span>
            </div>
            <div className="brief-grid">
              <InfoBlock
                label="Purpose"
                value={summary || "Analysis is still being prepared."}
              />
              <InfoBlock
                label="Work asset type"
                value={assetType}
                meta={
                  confidence
                    ? `${Math.round(Number(confidence) * 100)}% confidence`
                    : ""
                }
              />
              <InfoBlock
                label="Who should use it"
                value={
                  employeeBrief.whoShouldUseIt ||
                  "Employees who need this saved work context."
                }
              />
              <InfoBlock
                label="When to use it"
                value={
                  employeeBrief.whenToUseIt ||
                  "Use it while searching for the related document, repo, dashboard, SOP, or design."
                }
              />
              <InfoBlock
                label="Why it matters"
                value={
                  employeeBrief.whyItMatters ||
                  classification.reason ||
                  "No classification reason is available yet."
                }
              />
            </div>
          </section>

          <section className="work-detail-section">
            <div className="section-heading">
              <IoAlbums />
              <span>Routing & Tags</span>
            </div>
            <div className="tag-groups">
              <TagGroup
                label="Suggested collection"
                emptyText="No suggestion yet"
                tags={asset?.suggestedCollection ? [asset.suggestedCollection] : []}
              />
              <TagGroup
                label="Collections"
                emptyText="Not added to a collection yet"
                tags={collectionNames}
              />
              <TagGroup
                label="AI tags"
                emptyText="No tags generated yet"
                tags={allTags}
              />
            </div>
          </section>

          {relatedAssets.length > 0 && (
            <section className="work-detail-section">
              <div className="section-heading">
                <IoBriefcaseOutline />
                <span>Related Work</span>
              </div>
              <div className="related-work-list">
                {relatedAssets.map((relatedAsset) => {
                  const relatedLink =
                    typeof relatedAsset.link === "object"
                      ? relatedAsset.link
                      : null;
                  const href = relatedLink?.shortId
                    ? `${process.env.REACT_APP_FRONTEND_URL}/linkly/${relatedLink.shortId}`
                    : relatedAsset.canonicalUrl;

                  return (
                    <a
                      key={relatedAsset._id}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <strong>{relatedAsset.title || "Related asset"}</strong>
                      <span>
                        {formatAssetLabel(relatedAsset.assetType)} -{" "}
                        {formatAssetLabel(relatedAsset.sourceApp)}
                      </span>
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          <section className="work-detail-grid">
            <div className="work-detail-section">
              <div className="section-heading">
                <IoLinkOutline />
                <span>Access</span>
              </div>
              <LinkRow
                label="Short link"
                value={shortUrl}
                onCopy={() => copyValue("short", shortUrl)}
                copied={copied === "short"}
              />
              <LinkRow
                label="Source link"
                value={link.longUrl}
                onCopy={() => copyValue("source", link.longUrl)}
                copied={copied === "source"}
              />
              <a
                className="open-source-link"
                href={link.longUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open source
                <IoOpenOutline />
              </a>
            </div>

            <div className="work-detail-section">
              <div className="section-heading">
                <IoInformationCircleOutline />
                <span>Operations</span>
              </div>
              <MetricRow icon={<IoCalendarClearOutline />} label="Created" value={createdAt} />
              <MetricRow icon={<IoTimeOutline />} label="Updated" value={updatedAt} />
              <MetricRow icon={<IoPeopleOutline />} label="Engagement" value={`${link.viewerCount || 0} views`} />
              <MetricRow icon={<IoCheckmarkCircleOutline />} label="Analysis source" value={inputMode} />
              <MetricRow
                icon={<IoInformationCircleOutline />}
                label="Source of truth"
                value={asset?.sourceOfTruth ? formatAssetLabel(asset.sourceOfTruth) : "Unknown"}
              />
              <MetricRow
                icon={<IoPeopleOutline />}
                label="Owner team"
                value={asset?.ownerTeam || "Not assigned"}
              />
              <MetricRow
                icon={<IoWarningOutline />}
                label="Freshness risk"
                value={asset?.freshness?.staleRisk ? formatAssetLabel(asset.freshness.staleRisk) : "Unknown"}
              />
            </div>
          </section>

          {status === "FAILED" && (
            <section className="work-detail-section issue">
              <div className="section-heading">
                <IoWarningOutline />
                <span>Needs Attention</span>
              </div>
              <p>
                Linkly could not finish analysis for this link. The page may need
                connector access, an updated token, or a supported private-link
                flow before employees get a complete brief.
              </p>
            </section>
          )}
        </div>

        <div className="modal-actions">
          <button onClick={onClose} className="btn btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const InfoBlock = ({ label, value, meta }) => (
  <div className="info-block">
    <span>{label}</span>
    <strong>{value}</strong>
    {meta && <small>{meta}</small>}
  </div>
);

const LinkRow = ({ label, value, onCopy, copied }) => (
  <div className="work-link-row">
    <span>{label}</span>
    <div>
      <a href={value} target="_blank" rel="noopener noreferrer">
        {value}
      </a>
      <button type="button" onClick={onCopy} title={`Copy ${label}`}>
        <IoCopyOutline />
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  </div>
);

const MetricRow = ({ icon, label, value }) => (
  <div className="metric-row">
    <span className="metric-icon">{icon}</span>
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);

const TagGroup = ({ label, tags, emptyText }) => (
  <div className="tag-group">
    <span>{label}</span>
    {tags.length > 0 ? (
      <div className="work-tag-list">
        {tags.map((tag, index) => (
          <span key={`${String(tag)}-${index}`} className="work-tag">
            {typeof tag === "object" ? JSON.stringify(tag) : tag}
          </span>
        ))}
      </div>
    ) : (
      <p>{emptyText}</p>
    )}
  </div>
);

const normalizeClassification = (classification) => {
  if (!classification) return {};

  if (typeof classification === "string") {
    try {
      return JSON.parse(classification);
    } catch {
      return { category: classification };
    }
  }

  return classification;
};

const getDetailsStatus = (status) => {
  switch (status) {
    case "COMPLETED":
      return {
        label: "Brief ready",
        className: "ready",
        icon: <IoCheckmarkCircleOutline />,
        helper: "The AI-generated employee brief is ready.",
      };
    case "FAILED":
      return {
        label: "Needs review",
        className: "failed",
        icon: <IoWarningOutline />,
        helper: "Analysis could not be completed for this work link.",
      };
    default:
      return {
        label: "Processing",
        className: "pending",
        icon: <IoTimeOutline />,
        helper: "Linkly is preparing the employee brief for this link.",
      };
  }
};

const getInputModeLabel = (mode) => {
  switch (mode) {
    case "SNAPSHOT":
      return "Browser capture";
    case "AUTH_PROFILE":
      return "Authenticated browser";
    case "URL_SCRAPE":
      return "Connector or URL scan";
    default:
      return "Standard analysis";
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "Not available";
  return new Date(dateString).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getHostname = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "source";
  }
};

const formatAssetLabel = (value = "") =>
  String(value || "unknown")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default DetailsModal;
