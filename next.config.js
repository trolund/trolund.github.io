/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_CRONITORIO_CLIENT_KEY: process.env.NEXT_PUBLIC_CRONITORIO_CLIENT_KEY,
  },
  output: 'export',
  devIndicators: { position: 'top-left' },
  reactStrictMode: true,
  reactCompiler: true,
  productionBrowserSourceMaps: true,
  images: {
    loader: 'custom',
    loaderFile: './services/image-loader-service.ts',
  },
};

export default nextConfig;
