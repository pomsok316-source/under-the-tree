import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // 편지 이미지(JPEG base64)와 트리 장식 그림을 함께 보낼 수 있도록
      // 기본 1MB 제한보다 넉넉하게 올려둔다. (Firestore 문서 용량 제한은
      // src/lib/letterbox.ts의 *_MAX_BASE64_LENGTH 상수에서 별도로 지킨다.)
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
