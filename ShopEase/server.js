
// Entry point: checks the settings and starts the web server.
const config = require('./config/env');

if (config.jwtSecret.length < 32) {
  console.error('JWT_SECRET is missing or too short. Run "npm run setup" (see README.md).');
  process.exit(1);
}

const app = require('./app');

// Render health check endpoint
app.get('/api/ping', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ShopEase backend is running!'
  });
});

app.listen(config.port, (error) => {
  if (error) {
    console.error(`Could not start the server: ${error.message}`);
    process.exit(1);
  }
  console.log(`ShopEase is running at http://localhost:${config.port}`);
});
