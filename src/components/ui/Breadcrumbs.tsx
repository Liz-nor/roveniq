import { Link } from '@tanstack/react-router';
import { Home } from 'lucide-react';
export type BreadcrumbItem = {
  label: string;
  to?: string;
};

type BreadcrumbsProps = {
  /** Trail after "Home". The last item is the current page and is not a link. */
  items?: BreadcrumbItem[];
};

export default function Breadcrumbs({ items = [] }: BreadcrumbsProps) {
  const isHome = items.length === 0;

  return (
    <nav aria-label="breadcrumb" className="mb-4 text-sm text-neutral-200">
      <ol className="list-none p-0 inline-flex flex-wrap bg-primary rounded px-2">
        <li className="flex items-center">
          {isHome ? (
            <span aria-current="page" className="bg-primary rounded">
              <Home size={16} className="inline-block mr-1" />
            </span>
          ) : (
            <Link to="/" className="text-neutral-200 m-2">
              <Home size={16} className="inline-block mr-1" />
              Home
            </Link>
          )}
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center">
              <span className="mx-2" aria-hidden="true">
                /
              </span>
              {isLast || !item.to ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="text-neutral-200 underline"
                >
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="text-neutral-200">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
