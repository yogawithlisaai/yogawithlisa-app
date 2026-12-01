/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // classes.yogawithlisarose.com is a legacy marketing domain pointed at this app — once its
      // DNS targets Vercel (see Vercel project domain settings), this sends every path on that
      // host to the same path on the canonical app.yogawithlisa.ai, instead of GoDaddy's domain
      // forwarding, which only redirects the bare root and 404s on everything else.
      {
        source: "/:path*",
        has: [{ type: "host", value: "classes.yogawithlisarose.com" }],
        destination: "https://app.yogawithlisa.ai/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
