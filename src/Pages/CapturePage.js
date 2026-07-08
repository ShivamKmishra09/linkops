import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { IoBookmarkOutline, IoCheckmarkCircle, IoCopyOutline } from "react-icons/io5";

const getUserIdFromToken = (token) => {
  if (!token) return "";

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem("jwtToken");
      return "";
    }

    return payload.userId || payload.sub || payload.id || "";
  } catch {
    return "";
  }
};

const buildBookmarklet = (targetUrl) => {
  const targetOrigin = new URL(targetUrl).origin;

  const source = `(()=>{const pick=()=>{const s=(window.getSelection&&window.getSelection().toString().trim())||"";if(s.length>=100)return s;const r=document.querySelector("main,[role='main'],article,#content,.wiki-content")||document.body;const c=r.cloneNode(true);c.querySelectorAll("script,style,noscript,svg,canvas,iframe,nav,footer,header").forEach(n=>n.remove());return((c.innerText||document.body.innerText||"").replace(/\\s\\s+/g," ").trim()).slice(0,190000)};const p={source:"linkly-bookmarklet",url:location.href,title:document.title||location.href,description:(document.querySelector("meta[name='description']")||{}).content||"",text:pick(),capturedAt:new Date().toISOString()};const w=window.open("${targetUrl}","_blank");const send=()=>{try{w&&w.postMessage(p,"${targetOrigin}")}catch(e){}};setTimeout(send,700);setTimeout(send,1700);})();`;

  return `javascript:${encodeURIComponent(source)}`;
};

const CapturePage = () => {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [capture, setCapture] = useState(null);
  const captureUrl = `${window.location.origin}/capture`;
  const bookmarklet = useMemo(() => buildBookmarklet(captureUrl), [captureUrl]);

  const saveCapture = useCallback(async (payload) => {
    const token = localStorage.getItem("jwtToken");
    const userId = getUserIdFromToken(token);

    if (!token || !userId) {
      setStatus("error");
      setMessage("Log in to Linkly first, then click the bookmarklet again.");
      return;
    }

    if (!payload?.url || !payload?.text || payload.text.trim().length < 100) {
      setStatus("error");
      setMessage(
        "Captured text was too short. Select useful text on the page and click Save to Linkly again."
      );
      return;
    }

    setStatus("saving");
    setMessage("Saving captured page to Linkly...");

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/loggedin/${userId}/url`,
        {
          longUrl: payload.url,
          collectionIds: [],
          analysisSnapshotText: [
            `Title: ${payload.title || payload.url}`,
            payload.description ? `Description: ${payload.description}` : "",
            payload.text.trim(),
          ]
            .filter(Boolean)
            .join("\n\n"),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setStatus("success");
      setMessage(
        response.data.message === "Link refreshed successfully"
          ? "Existing Linkly link refreshed and queued for AI analysis."
          : "Saved to Linkly and queued for AI analysis."
      );
    } catch (error) {
      setStatus("error");
      setMessage(
        error.response?.data?.message ||
          "Could not save this page. Check that backend and worker are running."
      );
    }
  }, []);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin === window.location.origin) return;
      if (event.data?.source !== "linkly-bookmarklet") return;

      const payload = event.data;
      setCapture(payload);
      saveCapture(payload);
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [saveCapture]);

  const copyBookmarklet = async () => {
    await navigator.clipboard.writeText(bookmarklet);
    setStatus("success");
    setMessage("Bookmarklet copied. Create a bookmark and paste it as the URL.");
  };

  return (
    <main className="capture-page">
      <section className="capture-hero">
        <span className="hero-kicker">Browser capture</span>
        <h1>One-click save for private work pages.</h1>
        <p>
          Drag the bookmarklet to your bookmarks bar once. Then click it from any
          Confluence, Jira, dashboard, or doc page you already have open.
        </p>

        <div className="bookmarklet-card">
          <a className="bookmarklet-button" href={bookmarklet}>
            <IoBookmarkOutline />
            Save to Linkly
          </a>
          <button type="button" className="copy-bookmarklet-btn" onClick={copyBookmarklet}>
            <IoCopyOutline />
            Copy
          </button>
        </div>

        <div className="capture-steps">
          <span>1. Drag “Save to Linkly” to bookmarks</span>
          <span>2. Open an internal page where you are logged in</span>
          <span>3. Click the bookmarklet to save and analyze</span>
        </div>
      </section>

      <section className={`capture-status-card ${status}`}>
        <div>
          <strong>
            {status === "success" ? (
              <>
                <IoCheckmarkCircle /> Capture complete
              </>
            ) : status === "saving" ? (
              "Saving capture..."
            ) : status === "error" ? (
              "Capture needs attention"
            ) : (
              "Waiting for capture"
            )}
          </strong>
          <p>
            {message ||
              "After you click the bookmarklet on a work page, this tab receives the page text and saves it to Linkly."}
          </p>
        </div>
        {capture && (
          <div className="capture-preview">
            <span>{capture.title || capture.url}</span>
            <small>{(capture.text || "").length} characters captured</small>
          </div>
        )}
      </section>
    </main>
  );
};

export default CapturePage;
