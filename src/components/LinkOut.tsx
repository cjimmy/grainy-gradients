import { ReactNode } from 'react';

const SAFE_URL_PATTERN = /^(https?:\/\/|\/(?!\/)|#)/i;

interface ILinkOut {
  href: string;
  children?: ReactNode;
}
export const LinkOut: React.FC<ILinkOut> = ({ href = '#', children, ...rest }) => {
  const safeHref = SAFE_URL_PATTERN.test(href) ? href : '#';
  return (
    <a {...rest} href={safeHref} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  );
};
