const app = require('./api/index');
const port = process.env.PORT || 3001;

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
