import Link from 'next/link';
import type { ReactNode } from 'react';

type Props = { item: { href: string; plain?: boolean }; children: ReactNode; className?: string; onClick?: () => void };

export default function NavLink({ item, children, className, onClick }: Props) {
  return item.plain ? (
    <a href={item.href} className={className} onClick={onClick}>{children}</a>
  ) : (
    <Link href={item.href} className={className} onClick={onClick}>{children}</Link>
  );
}
