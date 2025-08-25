import React, { useEffect, useState } from "react";
import { getAuthUrl, getAccessToken } from "../spotifyConfig";

const Login = () => {
  const [authUrl, setAuthUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Check if we have an authorization code in the URL
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");
    const error = urlParams.get("error");

    if (error) {
      setError(`Spotify authorization failed: ${error}`);
      return;
    }

    if (code) {
      // We have a code, exchange it for an access token
      exchangeCodeForToken(code);
    } else {
      // No code, generate auth URL
      generateAuthUrl();
    }
  }, []);

  const generateAuthUrl = async () => {
    try {
      const url = await getAuthUrl();
      setAuthUrl(url);
    } catch (err) {
      console.error("Error generating auth URL:", err);
      setError("Failed to generate login URL");
    }
  };

  const exchangeCodeForToken = async (code) => {
    setLoading(true);
    try {
      const tokenData = await getAccessToken(code);
      
      // Store the token and redirect to your main app
      localStorage.setItem("spotify_access_token", tokenData.access_token);
      localStorage.setItem("spotify_refresh_token", tokenData.refresh_token);
      localStorage.setItem("spotify_token_expiry", 
        Date.now() + (tokenData.expires_in * 1000)
      );

      // Clear the code from URL and redirect to your main page
      window.history.replaceState({}, document.title, "/");
      window.location.href = "/"; // Or your main app route

    } catch (err) {
      console.error("Error exchanging code for token:", err);
      setError("Failed to authenticate. Please try again.");
      // Clear the failed code from URL
      window.history.replaceState({}, document.title, "/");
      generateAuthUrl(); // Regenerate auth URL for retry
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <p>Authenticating with Spotify...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={generateAuthUrl}>Try Again</button>
      </div>
    );
  }

  if (!authUrl) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <a
        href={authUrl}
        style={{
          padding: "12px 24px",
          backgroundColor: "#1DB954",
          color: "white",
          textDecoration: "none",
          borderRadius: "25px",
          fontWeight: "bold",
        }}
      >
        Login with Spotify
      </a>
    </div>
  );
};

export default Login;