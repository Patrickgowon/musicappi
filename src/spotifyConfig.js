import { generateCodeVerifier, generateCodeChallenge } from "./pkce";

const CLIENT_ID = "7173a1a6a93b4a25b59b2edf07e9e643";
const REDIRECT_URI = "http://127.0.0.1:3000";
const AUTH_ENDPOINT = "https://accounts.spotify.com/authorize";
const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const SCOPES = [
  "user-read-private",
  "user-read-email",
  "user-read-playback-state",
  "user-modify-playback-state",
  "user-read-currently-playing",
  "streaming",
];

// Generate authorization URL with PKCE
export const getAuthUrl = async () => {
  const verifier = generateCodeVerifier();
  localStorage.setItem("code_verifier", verifier);

  const challenge = await generateCodeChallenge(verifier);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    scope: SCOPES.join(" "),
    code_challenge: challenge,
    code_challenge_method: "S256",
  });

  return `${AUTH_ENDPOINT}?${params.toString()}`;
};

// Exchange authorization code for access token using PKCE
export const getAccessToken = async (code) => {
  const codeVerifier = localStorage.getItem("code_verifier");
  
  if (!codeVerifier) {
    throw new Error("Code verifier not found in localStorage");
  }

  try {
    const response = await fetch(TOKEN_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        grant_type: "authorization_code",
        code: code,
        redirect_uri: REDIRECT_URI,
        code_verifier: codeVerifier,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Token request failed: ${errorData.error_description || response.status}`);
    }

    const data = await response.json();
    
    // Clean up the code verifier after successful token exchange
    localStorage.removeItem("code_verifier");
    
    return data;
  } catch (error) {
    console.error("Error getting access token:", error);
    throw error;
  }
};

// Optional: Refresh token function
export const refreshAccessToken = async (refreshToken) => {
  try {
    const response = await fetch(TOKEN_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });

    if (!response.ok) {
      throw new Error(`Refresh token failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error refreshing access token:", error);
    throw error;
  }
};

// Utility function to check if token is expired
export const isTokenExpired = (expiryTime) => {
  return Date.now() > expiryTime;
};
// Add to the end of spotifyConfig.js
const defaultExport = {
    getAuthUrl,
    getAccessToken,
    refreshAccessToken,
    isTokenExpired,
    CLIENT_ID,
    REDIRECT_URI,
    SCOPES
  };
  
  export default defaultExport;

// Export constants for use in other components
export { CLIENT_ID, REDIRECT_URI, SCOPES };