"use client";

import type { FillerBankContent } from "@/types/prep-report";

interface FillerBankSectionProps {
  content: FillerBankContent;
  onChange: (content: FillerBankContent) => void;
}

export function FillerBankSection({ content, onChange }: FillerBankSectionProps) {
  function toggleUsed(catIndex: number, itemIndex: number) {
    const categories = content.categories.map((cat, ci) => {
      if (ci !== catIndex) return cat;
      const items = cat.items.map((item, ii) => {
        if (ii !== itemIndex) return item;
        return { ...item, used: !item.used };
      });
      return { ...cat, items };
    });
    onChange({ categories });
  }

  return (
    <div className="space-y-4">
      {content.categories.map((category, catIndex) => (
        <div key={catIndex}>
          <div className="text-xs font-medium text-accent uppercase tracking-wider mb-2">
            {category.name}
          </div>
          <div className="space-y-1">
            {category.items.map((item, itemIndex) => (
              <label
                key={item.id}
                className={`flex items-start gap-2.5 rounded-md px-2 py-1.5 cursor-pointer transition-colors hover:bg-elevated/30 ${
                  item.used ? "opacity-50" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={item.used}
                  onChange={() => toggleUsed(catIndex, itemIndex)}
                  className="mt-0.5 rounded border-border accent-accent shrink-0"
                />
                <span
                  className={`text-sm leading-relaxed ${
                    item.used ? "line-through text-text-muted" : "text-text"
                  }`}
                >
                  {item.text}
                </span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
