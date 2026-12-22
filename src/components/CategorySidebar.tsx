import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Layers,
  Search,
  X,
} from 'lucide-react';
import { CategoryDefinition } from '../types/marketplace';

interface CategorySidebarProps {
  categories: CategoryDefinition[];
  selectedCategory: string;
  selectedSubcategory: string;
  categoryCounts: Record<string, number>;
  subcategoryCounts: Record<string, number>;
  totalCount: number;
  allCategoriesLabel: string;
  categoriesHeading: string;
  onSelectCategory: (category: string, subcategory?: string) => void;
}

export function CategorySidebar({
  categories,
  selectedCategory,
  selectedSubcategory,
  categoryCounts,
  subcategoryCounts,
  totalCount,
  allCategoriesLabel,
  categoriesHeading,
  onSelectCategory,
}: CategorySidebarProps) {
  const [filterText, setFilterText] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>(
    selectedCategory !== 'all' ? selectedCategory : 'Rice'
  );
  const [hoveredCategory, setHoveredCategory] =
    useState<CategoryDefinition | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const filteredDirectory = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.subcategories.some((sub) => sub.toLowerCase().includes(q))
    );
  }, [filterText, categories]);

  const handleCategoryClick = (catName: string) => {
    if (expandedCategory === catName && selectedCategory === catName && !selectedSubcategory) {
      setExpandedCategory(null);
    } else {
      setExpandedCategory(catName);
    }
    onSelectCategory(catName, '');
  };

  const handleSubcategoryClick = (catName: string, subName: string) => {
    setExpandedCategory(catName);
    onSelectCategory(catName, subName);
    setHoveredCategory(null);
    setMobileOpen(false);
  };

  return (
    <aside
      aria-label="Wholesale Categories and Subcategories"
      onMouseLeave={() => setHoveredCategory(null)}
      className="relative w-full lg:w-[276px] xl:w-[292px] shrink-0 lg:sticky lg:top-[76px] z-30"
    >
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-[0_1px_3px_rgba(11,31,51,0.05)]">
        {/* Institutional Navy Directory Header */}
        <div className="bg-[#0B1F33] text-white px-4 py-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="flex items-center justify-between w-full lg:w-auto lg:pointer-events-none text-start cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#E6C080] shrink-0" />
              <span className="text-xs font-semibold tracking-wide">
                {categoriesHeading}
              </span>
            </span>

            <span className="lg:hidden inline-flex items-center gap-1.5 text-[11px] text-[#E6C080]">
              <span className="truncate max-w-[130px]">
                {selectedSubcategory || (selectedCategory === 'all' ? 'Browse 21 Sectors' : selectedCategory)}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  mobileOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          <span className="hidden lg:inline font-mono text-[11px] text-[#E6C080] tabular-nums shrink-0">
            {categories.length} Sectors
          </span>
        </div>

        {/* Interactive Body (Always visible on lg+, toggleable on mobile) */}
        <div className={`${mobileOpen ? 'block' : 'hidden'} lg:block`}>
          {/* Quick Search inside Categories & Subcategories */}
          <div className="p-2.5 border-b border-slate-200 bg-[#F8FAFC]">
            <div className="relative flex items-center">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute start-2.5 pointer-events-none" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter categories or sub-lines..."
                aria-label="Filter categories and subcategories"
                className="w-full h-8 ps-8 pe-7 text-xs bg-white border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0B1F33]"
              />
              {filterText && (
                <button
                  type="button"
                  onClick={() => setFilterText('')}
                  aria-label="Clear category search"
                  className="absolute end-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* All Categories Reset Row */}
          <div className="px-2 pt-2 pb-1">
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all', '');
                setHoveredCategory(null);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#0B1F33] text-white font-semibold'
                  : 'text-slate-800 hover:bg-slate-50 font-medium'
              }`}
            >
              <span className="truncate">{allCategoriesLabel}</span>
              <span
                className={`font-mono text-[11px] tabular-nums shrink-0 ${
                  selectedCategory === 'all' ? 'text-[#E6C080]' : 'text-slate-400'
                }`}
              >
                {totalCount}
              </span>
            </button>
          </div>

          <div className="mx-3 border-t border-slate-100" />

          {/* Scrollable 21-Category Accordion Tree */}
          <nav
            className="p-2 space-y-0.5 max-h-[460px] lg:max-h-[calc(100vh-205px)] overflow-y-auto"
            aria-label="Category tree"
          >
            {filteredDirectory.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-slate-500">
                No matching category or sub-category.
              </p>
            ) : (
              filteredDirectory.map((cat) => {
                const isSelectedCat = selectedCategory === cat.name;
                const isExpanded =
                  filterText.trim().length > 0 || expandedCategory === cat.name;
                const count = categoryCounts[cat.name] ?? 0;

                return (
                  <div
                    key={cat.name}
                    onMouseEnter={() => setHoveredCategory(cat)}
                    className="rounded-md"
                  >
                    <button
                      type="button"
                      onClick={() => handleCategoryClick(cat.name)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs transition-colors cursor-pointer ${
                        isSelectedCat && !selectedSubcategory
                          ? 'bg-[#0B1F33] text-white font-semibold'
                          : isSelectedCat
                          ? 'bg-[#0B1F33]/8 text-[#0B1F33] font-semibold'
                          : hoveredCategory?.name === cat.name
                          ? 'bg-slate-50 text-[#0B1F33] font-medium'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F33]'
                      }`}
                    >
                      <span className="truncate text-start">{cat.name}</span>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isSelectedCat && !selectedSubcategory
                              ? 'text-[#E6C080]'
                              : count > 0
                              ? 'text-slate-500'
                              : 'text-slate-300'
                          }`}
                        >
                          {count}
                        </span>
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                        )}
                      </span>
                    </button>

                    {/* Inline Expandable Sub-Categories */}
                    {isExpanded && (
                      <ul className="mt-0.5 mb-1.5 ms-3.5 ps-2.5 border-s border-slate-200 space-y-0.5">
                        {cat.subcategories.map((sub) => {
                          const isSubActive =
                            isSelectedCat && selectedSubcategory === sub;
                          const subCount =
                            subcategoryCounts[`${cat.name}::${sub}`] ?? 0;
                          return (
                            <li key={sub}>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSubcategoryClick(cat.name, sub)
                                }
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-[11px] transition-colors text-start cursor-pointer ${
                                  isSubActive
                                    ? 'bg-[#9A651F]/12 text-[#0B1F33] font-semibold'
                                    : 'text-slate-600 hover:text-[#0B1F33] hover:bg-slate-50'
                                }`}
                              >
                                <span className="truncate">{sub}</span>
                                {subCount > 0 && (
                                  <span className="font-mono text-[10px] text-[#9A651F] font-medium tabular-nums shrink-0">
                                    {subCount}
                                  </span>
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })
            )}
          </nav>
        </div>
      </div>

      {/* Desktop Hover Mega-Flyout Panel for Instant Sub-Category Discovery */}
      {hoveredCategory && (
        <div
          className="hidden lg:block absolute top-0 start-full ps-2.5 z-40 w-[356px]"
          onMouseEnter={() => setHoveredCategory(hoveredCategory)}
        >
          <div className="bg-white border border-slate-200 rounded-lg shadow-[0_18px_40px_-14px_rgba(11,31,51,0.22)] p-5">
            <div className="pb-3.5 border-b border-slate-200">
              <p className="text-[11px] font-medium text-[#9A651F]">
                Exporting Origins · {hoveredCategory.originHighlight}
              </p>
              <div className="flex items-baseline justify-between gap-2 mt-1">
                <h3 className="font-display text-lg font-semibold text-[#0B1F33]">
                  {hoveredCategory.name}
                </h3>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {categoryCounts[hoveredCategory.name] ?? 0} active lots
                </span>
              </div>
            </div>

            <div className="py-3.5">
              <p className="text-[11px] font-medium text-slate-400 mb-2">
                Wholesale Sub-Categories
              </p>
              <ul className="space-y-1">
                {hoveredCategory.subcategories.map((sub) => {
                  const subCount =
                    subcategoryCounts[`${hoveredCategory.name}::${sub}`] ?? 0;
                  const active =
                    selectedCategory === hoveredCategory.name &&
                    selectedSubcategory === sub;
                  return (
                    <li key={sub}>
                      <button
                        type="button"
                        onClick={() =>
                          handleSubcategoryClick(hoveredCategory.name, sub)
                        }
                        className={`w-full group flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs transition-colors text-start cursor-pointer ${
                          active
                            ? 'bg-[#0B1F33] text-white font-semibold'
                            : 'text-slate-700 hover:bg-[#F8FAFC] hover:text-[#0B1F33]'
                        }`}
                      >
                        <span className="truncate">{sub}</span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {subCount > 0 && (
                            <span
                              className={`font-mono text-[11px] tabular-nums ${
                                active ? 'text-[#E6C080]' : 'text-[#9A651F]'
                              }`}
                            >
                              {subCount}
                            </span>
                          )}
                          <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory(hoveredCategory.name, '');
                  setExpandedCategory(hoveredCategory.name);
                  setHoveredCategory(null);
                }}
                className="text-xs font-semibold text-[#0B1F33] hover:text-[#9A651F] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>View all {hoveredCategory.name}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <span className="text-[11px] text-slate-400">
                FOB · CIF · EXW
              </span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
