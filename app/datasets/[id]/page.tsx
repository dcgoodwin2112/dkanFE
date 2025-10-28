"use client";

import { use } from "react";
import Link from "next/link";
import { useDataset } from "@/lib/dkan/hooks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function DatasetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: dataset, isLoading, error } = useDataset(id);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-full mb-2" />
          <Skeleton className="h-6 w-2/3 mb-8" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (error || !dataset) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Dataset not found</CardTitle>
              <CardDescription>
                The dataset you're looking for doesn't exist or has been removed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/search">Browse all datasets</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <nav className="mb-4 text-base text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          {" / "}
          <Link href="/search" className="hover:text-foreground">
            Search
          </Link>
          {" / "}
          <span className="text-foreground">{dataset.title}</span>
        </nav>

        {/* Title and Description */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-4">{dataset.title}</h1>

          {/* Tags and Topics */}
          <div className="flex flex-wrap gap-2 mb-6">
            {dataset.theme?.map((theme, index) => {
              const themeText = typeof theme === 'string' ? theme : theme.data;
              const themeKey = typeof theme === 'string' ? `theme-${index}` : theme.identifier;
              return (
                <Badge key={themeKey} variant="secondary" className="text-sm px-3 py-1">
                  {themeText}
                </Badge>
              );
            })}
            {dataset.keyword?.map((keyword, index) => {
              const keywordText = typeof keyword === 'string' ? keyword : keyword.data;
              const keywordKey = typeof keyword === 'string' ? `keyword-${index}` : keyword.identifier;
              return (
                <Badge key={keywordKey} variant="outline" className="text-sm px-3 py-1">
                  {keywordText}
                </Badge>
              );
            })}
          </div>

          <p className="text-xl text-muted-foreground leading-relaxed">
            {dataset.description}
          </p>
        </div>

        {/* Metadata Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Dataset Information</CardTitle>
          </CardHeader>
          <CardContent className="text-base">
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dataset.publisher && (
                <>
                  <dt className="font-medium">Publisher</dt>
                  <dd>
                    {typeof dataset.publisher === 'string' 
                      ? dataset.publisher 
                      : dataset.publisher.data.name}
                  </dd>
                </>
              )}
              {dataset.issued && (
                <>
                  <dt className="font-medium">Issued</dt>
                  <dd>{format(new Date(dataset.issued), "MMMM d, yyyy")}</dd>
                </>
              )}
              {dataset.modified && (
                <>
                  <dt className="font-medium">Last Modified</dt>
                  <dd>{format(new Date(dataset.modified), "MMMM d, yyyy")}</dd>
                </>
              )}
              {dataset.license && (
                <>
                  <dt className="font-medium">License</dt>
                  <dd>
                    <a
                      href={dataset.license}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {dataset.license}
                    </a>
                  </dd>
                </>
              )}
              {dataset.accessLevel && (
                <>
                  <dt className="font-medium">Access Level</dt>
                  <dd className="capitalize">{dataset.accessLevel}</dd>
                </>
              )}
              {dataset.contactPoint && (
                <>
                  <dt className="font-medium">Contact</dt>
                  <dd>
                    {dataset.contactPoint.fn}
                    {dataset.contactPoint.hasEmail && (
                      <>
                        {" "}
                        <a
                          href={dataset.contactPoint.hasEmail}
                          className="text-blue-600 hover:underline"
                        >
                          (email)
                        </a>
                      </>
                    )}
                  </dd>
                </>
              )}
              {dataset.identifier && (
                <>
                  <dt className="font-medium">Identifier</dt>
                  <dd className="font-mono text-sm">{dataset.identifier}</dd>
                </>
              )}
            </dl>
          </CardContent>
        </Card>

        {/* Resources/Distributions */}
        {dataset.distribution && dataset.distribution.length > 0 && (
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-4">Resources</h2>
            <div className="space-y-4">
              {dataset.distribution.map((resource) => (
                <Card key={resource.identifier}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl">{resource.title}</CardTitle>
                        {resource.description && (
                          <CardDescription className="mt-2 text-base">
                            {resource.description}
                          </CardDescription>
                        )}
                      </div>
                      <Badge className="ml-4 text-sm px-3 py-1">{resource.format.toUpperCase()}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {resource.identifier && ['csv', 'json', 'xml', 'tsv', 'txt'].includes(resource.format?.toLowerCase() || '') && (
                        <>
                          <Button asChild variant="default" size="default" className="text-base">
                            <Link href={`/datasets/${dataset.identifier}/preview/${resource.identifier}`}>
                              Preview Data
                            </Link>
                          </Button>
                          <Button asChild variant="default" size="default" className="text-base">
                            <Link href={`/datasets/${dataset.identifier}/visualize/${resource.identifier}`}>
                              Visualize Data
                            </Link>
                          </Button>
                        </>
                      )}
                      {resource.downloadURL && (
                        <Button asChild variant="outline" size="default" className="text-base">
                          <a
                            href={resource.downloadURL}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Download
                          </a>
                        </Button>
                      )}
                      {resource.accessURL && resource.accessURL !== resource.downloadURL && (
                        <Button asChild variant="outline" size="default" className="text-base">
                          <a
                            href={resource.accessURL}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Access
                          </a>
                        </Button>
                      )}
                      {resource.byteSize && (
                        <span className="text-base text-muted-foreground flex items-center">
                          Size: {(resource.byteSize / 1024 / 1024).toFixed(2)} MB
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Back to Search */}
        <div className="mt-8">
          <Button asChild variant="outline">
            <Link href="/search">← Back to Search</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
