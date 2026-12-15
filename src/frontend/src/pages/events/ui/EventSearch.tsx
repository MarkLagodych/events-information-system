import type { CategoryRecord } from "../../../entities/catalog";
import { CategorySelector } from "../../../entities/catalog";
import { Input } from "../../../shared/ui/atoms/Input";
import { cardClass } from "../../../shared/ui/styles";

export interface EventFilters {
    query: string;
    setQuery: (query: string) => void;
    setCategory: (category: CategoryRecord | null) => void;
}

export function EventSearch(
    { categories, filters }: { categories: CategoryRecord[]; filters: EventFilters },
) {
    const { query, setQuery, setCategory } = filters;
    const categoriesById = new Map(categories.map((item) => [item.id, item]));

    return (
        <section
            className={`relative -mt-5 mx-3 p-4 sm:mx-8 sm:p-5 ${cardClass}`}
        >
            <div className="flex flex-col gap-2">
                <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search events, seminars, venues..."
                />
                <CategorySelector
                    displayType="filter"
                    categoriesById={categoriesById}
                    onSelect={setCategory}
                />
            </div>
        </section>
    );
}
