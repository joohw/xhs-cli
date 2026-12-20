import type { NextConfig } from "next";
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  // 仅 next dev 加载 proxy.dev.ts。静态导出由 Cloudflare Worker 处理查询参数。
  ...(process.env.NODE_ENV === 'development'
    ? { pageExtensions: ['dev.ts', 'tsx', 'ts', 'jsx', 'js'] }
    : { output: 'export' }),
  turbopack: {
    root: projectRoot,
  },
};

export default nextConfig;
