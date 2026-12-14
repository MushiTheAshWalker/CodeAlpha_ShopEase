// Reads .env once. Every other file takes its settings from here.
// With --online it reads .env.online instead (to set up the online database).
const path = require('path');
const envFile = process.argv.includes('--online') ? '.env.online' : '.env';
require('dotenv').config({ path: path.join(__dirname, '..', envFile), quiet: true });

const env = process.env;
const dbHost = env.DB_HOST || 'localhost';

// DB_SSL=false   : no encryption (your own computer)
// DB_SSL=require : encrypted, certificate not checked (Railway uses a self-signed one)
// DB_SSL=true    : encrypted and certificate checked (give DB_CA if it is private)
function sslOptions() {
  if (env.DB_SSL === 'require') return { rejectUnauthorized: false };
  if (env.DB_SSL !== 'true') return undefined;
  return { rejectUnauthorized: true, ...(env.DB_CA ? { ca: env.DB_CA.replace(/\\n/g, '\n') } : {}) };
}

const config = {
  port: Number(env.PORT) || 3000,
  isProduction: env.NODE_ENV === 'production',
  jwtSecret: env.JWT_SECRET || '',
  db: {
    host: dbHost,
    // MySQL 8 needs this for password login without SSL. Safe only on your own computer.
    allowPublicKeyRetrieval: ['localhost', '127.0.0.1'].includes(dbHost),
    port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER || 'root',
    password: env.DB_PASSWORD || '',
    database: env.DB_NAME || 'shopease',
    ssl: sslOptions(),
  },
  admin: { email: env.ADMIN_EMAIL || '', password: env.ADMIN_PASSWORD || '' },
  // Public address of the website (the Netlify address once online).
  siteUrl: (env.SITE_URL || `http://localhost:${Number(env.PORT) || 3000}`).replace(/\/+$/, ''),
  // Image storage. Leave empty to use the local uploads/ folder.
  bucket: {
    name: env.S3_BUCKET || '',
    endpoint: env.S3_ENDPOINT || '',
    region: env.S3_REGION || 'auto',
    accessKeyId: env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: env.S3_SECRET_ACCESS_KEY || '',
    forcePathStyle: env.S3_FORCE_PATH_STYLE === 'true',
  },
  email: {
    apiKey: env.RESEND_API_KEY || '',
    from: env.EMAIL_FROM || 'ShopEase <onboarding@resend.dev>',
    requireVerification: env.REQUIRE_EMAIL_VERIFICATION === 'true',
  },
};

module.exports = config;
