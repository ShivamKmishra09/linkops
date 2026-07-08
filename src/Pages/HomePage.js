import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Dashboard from "../components/DashBoard";
import { FiArrowRight, FiBarChart2, FiShield, FiZap } from "react-icons/fi";

const HomePage = () => {
  const [url, setUrl] = useState("");
  const [listUrls, setListUrls] = useState([]);

  useEffect(() => {
    const storedUrls = JSON.parse(localStorage.getItem("urls")) || [];
    setListUrls(storedUrls);
  }, []);

  const getUsageCount = () => {
    return parseInt(localStorage.getItem("usageCount")) || 0;
  };

  const incrementUsageCount = () => {
    let count = getUsageCount();
    localStorage.setItem("usageCount", count + 1);
  };

  const handleShortenLink = async () => {
    const count = getUsageCount();
    if (count >= 15) {
      alert("You have reached the maximum limit of 15 shortened links.");
      window.location.href = "/signup";
      return;
    }

    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      alert("Please enter a valid URL starting with 'http://' or 'https://'.");
      return;
    }

    if (listUrls.some((item) => item.longUrl === url)) {
      alert("This URL is already shortened.");
      return;
    }

    try {
      let random_string;
      let shortUrl;
      const existingShortUrls = listUrls.map(item => item.shortUrl);
      do {
        random_string = Math.random().toString(36).substring(2, 7);
        shortUrl = `${process.env.REACT_APP_FRONTEND_URL}/linkly/${random_string}`;
      } while (existingShortUrls.includes(shortUrl));

      const newUrl = { longUrl: url, shortUrl: shortUrl };

      const updatedUrls = [...listUrls, newUrl];
      localStorage.setItem("urls", JSON.stringify(updatedUrls));
      setListUrls(updatedUrls);
      incrementUsageCount();
      setUrl("");
    } catch (error) {
      console.error("Error shortening the URL", error);
    }
  };

  return (
    <main className="public-page">
      <section className="public-hero">
        <div className="public-hero-copy">
          <span className="eyebrow">Meesho LinkOps Hub</span>
          <h1>Trusted work links for fast-moving teams.</h1>
          <p>
            Organize SOPs, launch dashboards, seller-support playbooks, and
            incident links in one searchable workspace with AI summaries and
            live usage signals.
          </p>
          <div className="public-actions">
            <Link to="/signup" className="primary-action">
              Start workspace <FiArrowRight />
            </Link>
            <Link to="/login" className="secondary-action">
              Sign in
            </Link>
          </div>
        </div>

        <div className="quick-link-panel">
          <div className="panel-heading">
            <span>Quick short link</span>
            <strong>{15 - getUsageCount()} trials left</strong>
          </div>
          <div className="public-input-row">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste a dashboard, SOP, or campaign URL"
            />

            <button type="button" onClick={handleShortenLink}>
              Shorten
            </button>
          </div>
          <p>
            Try locally without an account, then register to save links,
            collections, analytics, and AI checks.
          </p>
        </div>
      </section>

      <section className="value-strip" aria-label="Product highlights">
        <div>
          <FiShield />
          <span>AI safety review before sharing</span>
        </div>
        <div>
          <FiZap />
          <span>Realtime status and click updates</span>
        </div>
        <div>
          <FiBarChart2 />
          <span>Collections for teams and workflows</span>
        </div>
      </section>

      <Dashboard urls={listUrls} />
    </main>
  );
};

export default HomePage;
