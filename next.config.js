module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  compiler: {
    styledComponents: { ssr: false },
  },
  transpilePackages: ['antd', 'rc-util', '@ant-design/icons', 'rc-picker'],
};
