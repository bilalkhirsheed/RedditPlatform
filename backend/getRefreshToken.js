import express from "express";
import open from "open";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 5000;

// Step 1: Redirect user to Reddit authorization page
app.get("/auth/reddit", (req, res) => {
  const params = new URLSearchParams({
    client_id: process.env.REDDIT_CLIENT_ID,
    response_type: "code",
    state: "random_state_string",
    redirect_uri: "http://localhost:5000/callback",
    duration: "permanent",
    scope: "read"
  });

  const url = `https://www.reddit.com/api/v1/authorize?${params}`;
  res.redirect(url);
});

// Step 2: Handle callback and exchange code for refresh token
app.get("/callback", async (req, res) => {
  const { code } = req.query;

  const credentials = Buffer.from(
    `${process.env.REDDIT_CLIENT_ID}:${process.env.REDDIT_CLIENT_SECRET}`
  ).toString("base64");

  try {
    const response = await axios.post(
      "https://www.reddit.com/api/v1/access_token",
      new URLSearchParams({
        grant_type: "authorization_code",
        code: code,
        redirect_uri: "http://localhost:5000/callback"
      }),
      {
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded"
        }
      }
    );

    console.log("\n✅ REFRESH TOKEN GENERATED SUCCESSFULLY:\n");
    console.log(response.data);
    res.send("✅ Refresh token generated! Check your terminal for the token.");
  } catch (err) {
    console.error("❌ Error getting token:", err.response?.data || err.message);
    res.send("Error generating refresh token. Check console.");
  }
});

app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  await open("http://localhost:5000/auth/reddit");
});
