import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 flex-wrap">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          {index > 0 && (
            <ChevronRight
              size={16}
              className="text-gray-400"
              aria-hidden="true"
            />
          )}

          {index === items.length - 1 ? (
            <span className="text-gray-900" aria-current="page">
              {item.label}
            </span>
          ) : (
            <a
              href={item.href}
              className="text-blue-600 hover:text-blue-800 hover:underline"
            >
              {item.label}
            </a>
          )}
        </div>
      ))}
    </nav>
  );
}
