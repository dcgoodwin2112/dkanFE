"use client";

import Link from "next/link";
import { useDatasets, useThemes } from "@/lib/dkan/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: datasets, isLoading: datasetsLoading } = useDatasets();
  const { data: themes, isLoading: themesLoading } = useThemes();

  const featuredDatasets = datasets?.slice(0, 6) || [];
  const topThemes = themes?.slice(0, 8) || [];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 to-white py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold tracking-tight sm:text-7xl mb-6 text-blue-600">
              Welcome to DKAN Data Catalog
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Explore, discover, and access open data. Search through our catalog of datasets
              to find the data you need.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="text-base">
                <Link href="/search">Browse All Datasets</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-base">
                <Link href="/about">Learn More</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold text-blue-600 mb-2">
                {datasetsLoading ? <Skeleton className="h-12 w-24 mx-auto" /> : datasets?.length || 0}
              </div>
              <div className="text-base text-muted-foreground">Total Datasets</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-blue-600 mb-2">
                {themesLoading ? <Skeleton className="h-12 w-24 mx-auto" /> : themes?.length || 0}
              </div>
              <div className="text-base text-muted-foreground">Topics</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-blue-600 mb-2">
                {datasetsLoading ? (
                  <Skeleton className="h-12 w-24 mx-auto" />
                ) : (
                  datasets?.reduce((sum, d) => sum + (d.distribution?.length || 0), 0) || 0
                )}
              </div>
              <div className="text-base text-muted-foreground">Resources</div>
            </div>
          </div>
        </div>
      </section>

      {/* Topics Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold mb-8 text-center">Browse by Topic</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {themesLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))
            ) : (
              topThemes.map((theme) => (
                <Link
                  key={theme.identifier}
                  href={`/search?theme=${encodeURIComponent(theme.data)}`}
                  className="group"
                >
                  <Card className="h-full transition-all hover:shadow-lg hover:border-blue-500">
                    <CardContent className="p-6 flex items-center justify-center text-center h-full">
                      <span className="font-medium group-hover:text-blue-600 transition-colors">
                        {theme.data}
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Featured Datasets Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-4xl font-bold">Featured Datasets</h2>
            <Button asChild variant="outline" className="text-base">
              <Link href="/search">View All</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {datasetsLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardHeader>
                </Card>
              ))
            ) : (
              featuredDatasets.map((dataset) => (
                <Link key={dataset.identifier} href={`/datasets/${dataset.identifier}`}>
                  <Card className="h-full transition-all hover:shadow-lg hover:border-blue-500">
                    <CardHeader>
                      <CardTitle className="line-clamp-2 text-xl">
                        {dataset.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-3 text-base">
                        {dataset.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {dataset.theme?.slice(0, 2).map((theme, index) => {
                          const themeText = typeof theme === 'string' ? theme : theme.data;
                          const themeKey = typeof theme === 'string' ? `theme-${index}` : theme.identifier;
                          return (
                            <Badge key={themeKey} variant="secondary" className="px-3 py-1">
                              {themeText}
                            </Badge>
                          );
                        })}
                        {dataset.distribution && dataset.distribution.length > 0 && (
                          <Badge variant="outline" className="px-3 py-1">
                            {dataset.distribution.length} {dataset.distribution.length === 1 ? 'resource' : 'resources'}
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
