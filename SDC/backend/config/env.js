import dotenv from 'dotenv';
dotenv.config();

const env = {
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/sdc',
  JWT_SECRET: process.env.JWT_SECRET,
  NODE_ENV: process.env.NODE_ENV || 'development',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: process.env.SMTP_PORT || 587,
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || 'noreply@sdc.com',
};

// Fail fast on missing critical env vars in production
const required = ['JWT_SECRET'];
if (env.NODE_ENV === 'production') required.push('MONGO_URI');

for (const key of required) {
  if (!env[key]) {
    console.error(`FATAL: Environment variable ${key} is not set.`);
    process.exit(1);
  }
}

export default env;
