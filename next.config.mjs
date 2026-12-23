const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy: the site loads scripts, styles, fonts and pictures only from itself.
// Next.js adds small inline scripts to every page, so script-src keeps 'unsafe-inline'.
// In development, React needs eval and the dev server a websocket for hot reload.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", // data: and blob: for picture previews before upload
  "font-src 'self' data:", // the fonts are embedded in font.css as data: URLs
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'", // no other site may show these pages in a frame (clickjacking)
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" }, // frame-ancestors for older browsers
  { key: "X-Content-Type-Options", value: "nosniff" }, // files are only ever read as their declared type
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, // private /my-booking links never leak to other sites
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  // Browsers only remember HTTPS-only after a visit over HTTPS, so this does nothing on localhost.
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["mongodb", "nodemailer"], // load the driver from node_modules on the server, never bundle it
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
