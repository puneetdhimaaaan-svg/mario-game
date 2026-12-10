const Api = {
  async registerLogin(username) {
    const r = await fetch("/api/auth/register-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username }),
    });
    return r.json();
  },
  async saveScore(payload) {
    const r = await fetch("/api/scores/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!r.ok) throw new Error("save failed");
    return r.json();
  },
  async getLeaderboard() {
    const r = await fetch("/api/leaderboard");
    return r.json();
  },
  async getProfile(username) {
    const r = await fetch("/api/user/profile?username=" + encodeURIComponent(username));
    return r.json();
  },
};
