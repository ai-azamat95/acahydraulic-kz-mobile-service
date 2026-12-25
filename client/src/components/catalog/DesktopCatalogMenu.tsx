import {tr,localizedHref} from '@/lib/mainText';
import { useId, useState } from "react";
import { ChevronDown, ChevronRight, CircuitBoard, Cog, Gauge, PackageCheck, Truck } from "lucide-react";
import { Link } from "@/components/MainLink";

import sections from "@shared/catalog-sections.json";
import { partCategories, type CatalogLanguage } from "@/content/partsCatalog";
import { catalogSearchHref } from "@/lib/catalogLinks";

const icons = { equipment: Truck, hydraulics: Gauge, electrical: CircuitBoard, engines: Cog, other: PackageCheck };
const copy = {
  ru: { title: "Быстрый выбор категории", engines: "Двигатели в сборе" },
  kz: { title: "Санатты жылдам таңдау", engines: "Қозғалтқыштар жинағы" },
  en: { title: "Quick category selection", engines: "Complete engines" },
} as const;

export default function DesktopCatalogMenu({ language }: { language: CatalogLanguage }) {
  const prefix = useId();
  const [section, setSection] = useState<string | null>(null);

  return (
    <nav className="aca-catalog-desktop-menu" aria-label={tr(copy[language].title)}>
      <p className="aca-catalog-desktop-menu-title" aria-hidden="true">{tr(copy[language].title)}</p>
      <div className="aca-catalog-desktop-menu-groups">
        {sections.map(group => {
          const Icon = icons[group.id as keyof typeof icons];
          const open = group.id === section;
          return (
            <button
              key={group.id}
              id={`${prefix}-control-${group.id}`}
              type="button"
              aria-expanded={open}
              aria-controls={`${prefix}-panel-${group.id}`}
              onClick={() => setSection(open ? null : group.id)}
            >
              <Icon className="aca-menu-category-icon" aria-hidden="true" />
              <span>{tr(group[language])}</span>
              <ChevronDown className="aca-menu-category-arrow" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      {sections.map(group => (
        <ul
          key={group.id}
          className="aca-catalog-desktop-menu-links"
          id={`${prefix}-panel-${group.id}`}
          aria-labelledby={`${prefix}-control-${group.id}`}
          hidden={section !== group.id}
        >
          {group.id === "engines" && <li><Link href={localizedHref("/parts/engines-complete/")}>{tr(copy[language].engines)}<ChevronRight aria-hidden="true" /></Link></li>}
          {group.categories.map(id => {
            const cat = partCategories.find(value => value.id === id);
            return cat && (
              <li key={cat.id}>
                <Link href={localizedHref(catalogSearchHref("", cat.id))}>{tr(cat[language])}<ChevronRight aria-hidden="true" /></Link>
              </li>
            );
          })}
        </ul>
      ))}
    </nav>
  );
}
