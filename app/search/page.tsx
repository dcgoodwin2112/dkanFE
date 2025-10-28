"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSearchDatasets } from "@/lib/dkan/hooks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { SearchParams } from "@/lib/dkan/types";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get("fulltext") || "");

  // Build search parameters from URL
  const params: SearchParams = {
    fulltext: searchParams.get("fulltext") || undefined,
    theme: searchParams.get("theme") || undefined,
    keyword: searchParams.get("keyword") || undefined,
    publisher__name: searchParams.get("publisher__name") || undefined,
    "page-size": 20,
    page: 1,
    facets: "theme,keyword,publisher__name",
  };

  const { data, isLoading } = useSearchDatasets(params);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const url = new URL(window.location.href);
    if (searchInput) {
      url.searchParams.set("fulltext", searchInput);
    } else {
      url.searchParams.delete("fulltext");
    }
    window.location.href = url.toString();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold mb-8">Search Datasets</h1>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2">
            <Input
              type="search"
              placeholder="Search datasets..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="flex-1 text-base"
            />
            <Button type="submit" className="text-base">Search</Button>
          </div>
        </form>

        {/* Active Filters */}
        {(params.fulltext || params.theme || params.keyword || params.publisher__name) && (
          <div className="mb-6 flex flex-wrap gap-2 items-center">
            <span className="text-sm font-medium">Active filters:</span>
            {params.fulltext && (
              <Badge variant="secondary" className="px-3 py-1">
                Search: {params.fulltext}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 ml-2"
                  onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.delete("fulltext");
                    window.location.href = url.toString();
                  }}
                >
                  ×
                </Button>
              </Badge>
            )}
            {params.theme && (
              <Badge variant="secondary" className="px-3 py-1">
                Topic: {params.theme}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 ml-2"
                  onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.delete("theme");
                    window.location.href = url.toString();
                  }}
                >
                  ×
                </Button>
              </Badge>
            )}
            {params.keyword && (
              <Badge variant="secondary" className="px-3 py-1">
                Tag: {params.keyword}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 ml-2"
                  onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.delete("keyword");
                    window.location.href = url.toString();
                  }}
                >
                  ×
                </Button>
              </Badge>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar with Facets */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <h2 className="font-semibold text-xl mb-4">Filter by</h2>

              {/* Theme Facets */}
              {data?.facets?.theme && data.facets.theme.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-base mb-2">Topics</h3>
                  <div className="space-y-2">
                    {data.facets.theme.slice(0, 10).map((facet) => (
                      <Link
                        key={facet.name}
                        href={`/search?theme=${encodeURIComponent(facet.name)}`}
                        className="block text-base hover:text-blue-600"
                      >
                        {facet.name} ({facet.total})
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Keyword Facets */}
              {data?.facets?.keyword && data.facets.keyword.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-base mb-2">Tags</h3>
                  <div className="space-y-2">
                    {data.facets.keyword.slice(0, 10).map((facet) => (
                      <Link
                        key={facet.name}
                        href={`/search?keyword=${encodeURIComponent(facet.name)}`}
                        className="block text-base hover:text-blue-600"
                      >
                        {facet.name} ({facet.total})
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            <div className="mb-4">
              <p className="text-muted-foreground">
                {isLoading ? "Loading..." : `${data?.total || 0} datasets found`}
              </p>
            </div>

            <div className="space-y-6">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full" />
                    </CardHeader>
                  </Card>
                ))
              ) : data?.results && data.results.length > 0 ? (
                data.results.map((dataset) => (
                  <Link
                    key={dataset.identifier}
                    href={`/datasets/${dataset.identifier}`}
                  >
                    <Card className="transition-all hover:shadow-lg hover:border-blue-500">
                      <CardHeader>
                        <CardTitle className="text-2xl">{dataset.title}</CardTitle>
                        <CardDescription className="line-clamp-2 text-base">
                          {dataset.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {dataset.theme?.slice(0, 3).map((theme, index) => {
                            const themeText = typeof theme === 'string' ? theme : theme.data;
                            const themeKey = typeof theme === 'string' ? `theme-${index}` : theme.identifier;
                            return (
                              <Badge key={themeKey} variant="secondary" className="px-3 py-1">
                                {themeText}
                              </Badge>
                            );
                          })}
                          {dataset.keyword?.slice(0, 3).map((keyword, index) => {
                            const keywordText = typeof keyword === 'string' ? keyword : keyword.data;
                            const keywordKey = typeof keyword === 'string' ? `keyword-${index}` : keyword.identifier;
                            return (
                              <Badge key={keywordKey} variant="outline" className="px-3 py-1">
                                {keywordText}
                              </Badge>
                            );
                          })}
                          {dataset.distribution && dataset.distribution.length > 0 && (
                            <Badge className="px-3 py-1">
                              {dataset.distribution.length}{" "}
                              {dataset.distribution.length === 1 ? "resource" : "resources"}
                            </Badge>
                          )}
                        </div>
                        {dataset.modified && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Updated: {new Date(dataset.modified).toLocaleDateString()}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                ))
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>No datasets found</CardTitle>
                    <CardDescription>
                      Try adjusting your search terms or filters.
                    </CardDescription>
                  </CardHeader>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
