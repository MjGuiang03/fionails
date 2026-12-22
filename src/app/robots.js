// Keep the nail tech's admin and the API out of search results.
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/my-booking"] },
  };
}
