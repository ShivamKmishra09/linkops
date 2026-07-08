import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  IoArrowBack,
  IoBriefcaseOutline,
  IoCheckmarkCircleOutline,
  IoConstructOutline,
  IoFolderOpenOutline,
  IoOpenOutline,
  IoSearchOutline,
  IoShieldCheckmarkOutline,
  IoSparklesOutline,
  IoWarningOutline,
} from "react-icons/io5";
import "./SearchPage.css";

const assetTypeOptions = [
  ["github_repo", "GitHub repos"],
  ["github_pr", "GitHub PRs"],
  ["github_issue", "GitHub issues"],
  ["doc", "Docs"],
  ["sheet", "Sheets"],
  ["figma", "Figma"],
  ["krd", "KRD"],
  ["prd", "PRD"],
  ["dashboard", "Dashboards"],
  ["sop", "SOPs"],
  ["runbook", "Runbooks"],
  ["incident", "Incidents"],
  ["rca", "RCA"],
  ["onboarding", "Onboarding"],
];

const roleOptions = [
  ["", "All roles"],
  ["engineering", "Engineering"],
  ["product", "Product"],
  ["data", "Data"],
  ["ops", "Ops"],
  ["support", "Support"],
  ["leadership", "Leadership"],
];

const SearchPage = () => {
  const [userId, setUserId] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [assetTypes, setAssetTypes] = useState([]);
  const [sourceOfTruthOnly, setSourceOfTruthOnly] = useState(false);
  const [results, setResults] = useState([]);
  const [health, setHealth] = useState(null);
  const [insights, setInsights] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [isOrganizing, setIsOrganizing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const token = useMemo(() => localStorage.getItem("jwtToken"), []);

  const getUserIdFromToken = useCallback(() => {
    if (!token) return "";
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.userId || payload.sub || payload.id || "";
    } catch {
      return "";
    }
  }, [token]);

  const searchAssets = useCallback(
    async (targetUserId, searchQuery = query, overrides = {}) => {
      if (!targetUserId || !token) return;

      setIsSearching(true);
      setError("");
      try {
        const response = await axios.post(
          `${process.env.REACT_APP_BACKEND_URL}/loggedin/${targetUserId}/search`,
          {
            query: searchQuery,
            role: overrides.role ?? role,
            assetTypes: overrides.assetTypes ?? assetTypes,
            sourceOfTruthOnly:
              overrides.sourceOfTruthOnly ?? sourceOfTruthOnly,
            limit: 24,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          setResults(response.data.assets || []);
        }
      } catch (requestError) {
        console.error("Knowledge search failed:", requestError);
        setError(
          requestError.response?.data?.message ||
            "Search failed. Restart backend if the new routes are not loaded."
        );
      } finally {
        setIsSearching(false);
      }
    },
    [assetTypes, query, role, sourceOfTruthOnly, token]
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

        const healthResponse = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/loggedin/${decodedUserId}/knowledge-health`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (healthResponse.data.success) {
          setHealth(healthResponse.data.health);
        }

        const insightsResponse = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/loggedin/${decodedUserId}/knowledge-insights`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (insightsResponse.data.success) {
          setInsights(insightsResponse.data.insights);
        }

        const initialSearchResponse = await axios.post(
          `${process.env.REACT_APP_BACKEND_URL}/loggedin/${decodedUserId}/search`,
          {
            query: "",
            role: "",
            assetTypes: [],
            sourceOfTruthOnly: false,
            limit: 24,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (initialSearchResponse.data.success) {
          setResults(initialSearchResponse.data.assets || []);
        }
      } catch (authError) {
        console.error("Search page authentication failed:", authError);
        window.location.href = "/login";
      } finally {
        setIsLoading(false);
      }
    };

    authenticateAndLoad();
  }, [getUserIdFromToken, token]);

  const toggleAssetType = (assetType) => {
    setAssetTypes((prev) =>
      prev.includes(assetType)
        ? prev.filter((item) => item !== assetType)
        : [...prev, assetType]
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    searchAssets(userId);
  };

  const organizeSuggestedCollections = async () => {
    if (!userId || !token) return;

    setIsOrganizing(true);
    setNotice("");
    setError("");
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/loggedin/${userId}/organize-suggested-collections`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNotice(
          `Organized ${response.data.linksOrganized || 0} links into suggested collections.`
        );
      }
    } catch (organizeError) {
      console.error("Failed to organize suggested collections:", organizeError);
      setError(
        organizeError.response?.data?.message ||
          "Could not organize suggested collections."
      );
    } finally {
      setIsOrganizing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="search-page">
        <div className="search-shell">
          <p className="search-loading">Loading work search...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="search-page">
      <div className="search-shell">
        <Link to="/home" className="search-back-link">
          <IoArrowBack />
          Back to dashboard
        </Link>

        <section className="search-workspace">
          <div className="search-header">
            <div>
              <span className="search-eyebrow">AI Work Memory</span>
              <h1>Find links by what you remember</h1>
              <p>
                Search saved repos, docs, dashboards, Figma links, KRDs, PRDs,
                SOPs, and incident notes using business or engineering context.
              </p>
            </div>
            <div className="search-health">
              <span>Knowledge assets</span>
              <strong>{health?.totalAssets || 0}</strong>
              <small>
                {health?.readyAssets || 0} ready - {health?.failedAssets || 0} failed
              </small>
            </div>
          </div>

          <form className="search-panel" onSubmit={handleSubmit}>
            <label className="search-input-wrap">
              <span>Search context</span>
              <div>
                <IoSearchOutline />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try: seller onboarding KRD, pricing dashboard, checkout runbook"
                />
              </div>
            </label>

            <div className="search-controls">
              <label>
                <span>Role lens</span>
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                >
                  {roleOptions.map(([value, label]) => (
                    <option key={value || "all"} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="search-checkbox">
                <input
                  type="checkbox"
                  checked={sourceOfTruthOnly}
                  onChange={(event) =>
                    setSourceOfTruthOnly(event.target.checked)
                  }
                />
                <span>Source of truth only</span>
              </label>

              <button type="submit" disabled={isSearching}>
                <IoSearchOutline />
                {isSearching ? "Searching" : "Search"}
              </button>
            </div>

            <div className="asset-filter-list" aria-label="Asset type filters">
              {assetTypeOptions.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={assetTypes.includes(value) ? "selected" : ""}
                  onClick={() => toggleAssetType(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </form>
        </section>

        {error && <div className="search-error">{error}</div>}
        {notice && <div className="search-notice">{notice}</div>}

        <section className="knowledge-insights">
          <div className="insights-card action-card">
            <div className="insights-heading">
              <IoConstructOutline />
              <span>Knowledge hygiene</span>
            </div>
            {insights?.actionItems?.length ? (
              <div className="action-list">
                {insights.actionItems.slice(0, 5).map((item) => (
                  <div key={`${item.type}-${item.assetId}`} className="action-item">
                    <strong>{item.title || "Work asset"}</strong>
                    <span>{item.message}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p>No urgent owner, freshness, or duplicate issues found.</p>
            )}
          </div>

          <div className="insights-card">
            <div className="insights-heading">
              <IoFolderOpenOutline />
              <span>Suggested collections</span>
            </div>
            <div className="suggestion-list">
              {(insights?.collectionSuggestions || []).slice(0, 5).map((item) => (
                <div key={item.name} className="suggestion-item">
                  <strong>{item.name}</strong>
                  <span>{item.linkCount} links</span>
                </div>
              ))}
              {!insights?.collectionSuggestions?.length && (
                <p>No suggestions yet. Add analyzed links first.</p>
              )}
            </div>
            <button
              type="button"
              className="organize-btn"
              onClick={organizeSuggestedCollections}
              disabled={isOrganizing}
            >
              <IoSparklesOutline />
              {isOrganizing ? "Organizing" : "Organize suggested collections"}
            </button>
          </div>

          <div className="insights-card">
            <div className="insights-heading">
              <IoBriefcaseOutline />
              <span>Role-ready assets</span>
            </div>
            <div className="role-ready-grid">
              {Object.entries(insights?.byRole || {}).map(([roleName, assets]) => (
                <button
                  key={roleName}
                  type="button"
                  onClick={() => {
                    setRole(roleName);
                    searchAssets(userId, query, { role: roleName });
                  }}
                >
                  <strong>{formatLabel(roleName)}</strong>
                  <span>{assets.length} ready</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="search-results">
          <div className="results-heading">
            <span>{results.length} result{results.length === 1 ? "" : "s"}</span>
            <small>
              {health?.missingOwner || 0} missing owner - {health?.staleAssets || 0} stale risk
            </small>
          </div>

          {results.length === 0 ? (
            <div className="empty-search-state">
              <IoBriefcaseOutline />
              <strong>No matching work links yet</strong>
              <p>
                Add more links or wait for AI analysis to finish, then search by
                remembered context, project name, metric, owner, or artifact type.
              </p>
            </div>
          ) : (
            <div className="result-list">
              {results.map((asset) => (
                <ResultCard key={asset._id} asset={asset} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

const ResultCard = ({ asset }) => {
  const sourceUrl = asset.link?.longUrl || asset.canonicalUrl;
  const shortUrl = asset.link?.shortId
    ? `${process.env.REACT_APP_FRONTEND_URL}/linkly/${asset.link.shortId}`
    : sourceUrl;

  return (
    <article className="result-card">
      <div className="result-card-main">
        <div className="result-title-row">
          <h2>{asset.title || "Untitled work asset"}</h2>
          <span>{formatLabel(asset.assetType)}</span>
        </div>
        <p>{asset.employeeBrief?.whatThisIs || "No brief generated yet."}</p>
        <div className="result-meta">
          <span>
            <IoBriefcaseOutline />
            {formatLabel(asset.sourceApp)}
          </span>
          <span>
            <IoCheckmarkCircleOutline />
            {asset.whyMatched || "Matched saved context"}
          </span>
          <span>
            <IoShieldCheckmarkOutline />
            Source of truth: {formatLabel(asset.sourceOfTruth || "unknown")}
          </span>
          <span>
            <IoWarningOutline />
            Freshness: {formatLabel(asset.freshness?.staleRisk || "unknown")}
          </span>
        </div>
        <div className="result-tags">
          {(asset.tags || []).slice(0, 8).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
      <div className="result-actions">
        <a href={shortUrl} target="_blank" rel="noopener noreferrer">
          Open short link
          <IoOpenOutline />
        </a>
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
          Open source
          <IoOpenOutline />
        </a>
      </div>
    </article>
  );
};

const formatLabel = (value = "") =>
  String(value || "unknown")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default SearchPage;
