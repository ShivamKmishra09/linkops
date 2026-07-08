import "./App.css";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { useEffect, useState } from "react";
import HomePage from "./Pages/HomePage";
import HomePageLoggedin from "./Pages/HomePageLoggedin";
import Subscription from "./Pages/Subscription";
import Navbar from "./components/navbar";
import NavbarLoggedin from "./components/navbarlogin";
import LoginPage from "./Pages/login";
import SignUp from "./Pages/signup";
import RedirectUrl from "./Pages/redirect_url";
import WarningPage from "./components/WarningPage";
import SharedCollection from "./Pages/SharedCollection";
import CapturePage from "./Pages/CapturePage";
import ConnectorsPage from "./Pages/ConnectorsPage";
import SearchPage from "./Pages/SearchPage";

import axios from "axios";

axios.defaults.withCredentials = true;

function App() {
  return (
    <>
      <Router>
        <Navbars />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/loggedin/subscription" element={<Subscription />} />
          <Route path="/home" element={<HomePageLoggedin />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/connectors" element={<ConnectorsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/linkly/:shortUrl" element={<RedirectUrl />} />
          <Route path="/capture" element={<CapturePage />} />
          <Route
            path="/shared/collections/:collectionId"
            element={<SharedCollection />}
          />
          <Route path="*" element={<h1>Not Found</h1>} />
          <Route path="/warning" element={<WarningPage />} />
        </Routes>
      </Router>
    </>
  );
}

function Navbars() {
  const location = useLocation();
  const [authUser, setAuthUser] = useState(() => getAuthUserFromToken());

  useEffect(() => {
    const syncAuthUser = () => setAuthUser(getAuthUserFromToken());

    window.addEventListener("storage", syncAuthUser);
    window.addEventListener("focus", syncAuthUser);
    syncAuthUser();

    return () => {
      window.removeEventListener("storage", syncAuthUser);
      window.removeEventListener("focus", syncAuthUser);
    };
  }, [location.pathname]);

  if (authUser) {
    return <NavbarLoggedin user={authUser} />;
  }

  return <Navbar />;
}

function getAuthUserFromToken() {
  const token = localStorage.getItem("jwtToken");
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const expiresAt = payload.exp ? payload.exp * 1000 : null;

    if (expiresAt && expiresAt < Date.now()) {
      localStorage.removeItem("jwtToken");
      return null;
    }

    return {
      id: payload.userId || payload.sub || payload.id,
      email: payload.email || "",
      name: payload.username || payload.name || payload.email || "User",
    };
  } catch {
    localStorage.removeItem("jwtToken");
    return null;
  }
}

export default App;
