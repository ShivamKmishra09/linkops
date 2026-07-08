import React from "react";
import { LuLogIn } from "react-icons/lu";
import { FiArrowRight } from "react-icons/fi";
function Navbar() {
  const redirect_home = () => {
    try {
      window.location.href = "/";
    } catch (err) {
      console.log(err);
    }
  };
  const redirect_login = () => {
    try {
      window.location.href = "/login";
    } catch (err) {
      console.log(err);
    }
  };
  const redirect_register = () => {
    try {
      window.location.href = "/signup";
    } catch (err) {
      console.log(err);
    }
  };
  return (
    <div className="navbar">
      <div
        className="brand-mark"
        onClick={redirect_home}
        style={{ cursor: "pointer" }}
      >
        <span>Linkly</span>
        <small>LinkOps</small>
      </div>
      <div className="navbar-buttons">
        {/* <button className="navbar-button" id="home" onClick={redirect_home}>
          Home
        </button> */}
        <button className="navbar-button" id="login" onClick={redirect_login}>
          Login <LuLogIn />
        </button>
        <button
          className="navbar-button primary-nav-action"
          id="register"
          onClick={redirect_register}
        >
          Register <FiArrowRight />
        </button>
      </div>
    </div>
  );
}

export default Navbar;
