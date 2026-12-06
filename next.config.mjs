export default {
  devIndicators: false,
  output: 'standalone',
  outputFileTracingExcludes: {
    '/*': [
      '**/node_modules/sharp/**',
      '**/node_modules/@img/**',
      '.data/**',
      '.env*',
    ],
  },
  outputFileTracingRoot: process.cwd(),
  outputFileTracingIncludes: { '/api/v1/*': ['./assets/*.png'] },
  images: { unoptimized: true },
  serverExternalPackages: ['@modelcontextprotocol/sdk'],
}
