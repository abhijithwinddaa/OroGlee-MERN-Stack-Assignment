const { createApp } = require("./app");
const port = process.env.PORT || 5000;

createApp()
  .then((app) => {
    app.listen(port, () => {
      console.log(`OroGlee API running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize database", error);
    process.exit(1);
  });
