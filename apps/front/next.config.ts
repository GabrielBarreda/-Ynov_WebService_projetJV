import type { NextConfig } from 'next';

// Next sert uniquement le front : l'auth et les données passent par l'api NestJS.
// Même origine que l'api pour que le cookie httpOnly du refresh token passe sans CORS.
const API_URL = process.env.API_URL ?? 'http://localhost:3000';

const config: NextConfig = {
  rewrites: async () => [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }],
};

export default config;
