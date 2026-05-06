const { createApp } = require("./app");

const app = createApp();
const PORT = Number(process.env.PORT || 3000);

app.listen(PORT, () => {
  console.log(`[${new Date().toISOString()}] Server listening on http://localhost:${PORT}`);
});

