"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useDataset, useDatastoreResource } from "@/lib/dkan/hooks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ResourcePreviewPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const datasetId = params.id as string;
  const resourceId = params.resourceId as string;
  
  const page = parseInt(searchParams.get("page") || "1", 10);
  const sortColumn = searchParams.get("sort") || undefined;
  const sortOrder = searchParams.get("order") as "asc" | "desc" | undefined || "asc";
  const limit = 100;
  const offset = (page - 1) * limit;

  // Parse filters from URL
  const [filters, setFilters] = useState<Array<{ property: string; value: string; operator: string }>>(() => {
    const filterParams = searchParams.getAll("filter");
    return filterParams.map(f => {
      const parts = f.split(":");
      const property = parts[0] || "";
      const operator = parts[1] || "=";
      const value = parts[2] || "";
      return { property, value, operator };
    }).filter(f => f.property && f.value); // Only keep valid filters
  });

  const [showFilterForm, setShowFilterForm] = useState(false);
  const [newFilter, setNewFilter] = useState({ property: "", value: "", operator: "=" });

  const { data: dataset, isLoading: datasetLoading } = useDataset(datasetId);
  
  // Build sort parameter for the query
  const sorts = sortColumn ? [{ property: sortColumn, order: sortOrder }] : undefined;
  
  // Build conditions from filters
  const conditions = filters.length > 0 ? filters.map(f => ({
    property: f.property,
    value: f.value,
    operator: f.operator as "=" | "!=" | ">" | "<" | ">=" | "<=" | "LIKE" | "IN"
  })) : undefined;
  
  const { data: datastoreData, isLoading: datastoreLoading, error } = useDatastoreResource(
    resourceId,
    limit,
    offset,
    sorts,
    conditions
  );

  const handleSort = (column: string) => {
    const currentUrl = new URL(window.location.href);
    
    // If clicking the same column, toggle the order
    if (sortColumn === column) {
      const newOrder = sortOrder === "asc" ? "desc" : "asc";
      currentUrl.searchParams.set("order", newOrder);
    } else {
      // New column, default to ascending
      currentUrl.searchParams.set("sort", column);
      currentUrl.searchParams.set("order", "asc");
    }
    
    // Reset to page 1 when sorting changes
    currentUrl.searchParams.set("page", "1");
    
    router.push(currentUrl.pathname + currentUrl.search);
  };

  const handleAddFilter = () => {
    if (!newFilter.property || !newFilter.value) {
      return;
    }
    
    const updatedFilters = [...filters, newFilter];
    setFilters(updatedFilters);
    
    const currentUrl = new URL(window.location.href);
    // Clear existing filter params
    currentUrl.searchParams.delete("filter");
    // Add all filters
    updatedFilters.forEach(f => {
      currentUrl.searchParams.append("filter", `${f.property}:${f.operator}:${f.value}`);
    });
    // Reset to page 1
    currentUrl.searchParams.set("page", "1");
    
    router.push(currentUrl.pathname + currentUrl.search);
    
    // Reset form
    setNewFilter({ property: "", value: "", operator: "=" });
    setShowFilterForm(false);
  };

  const handleRemoveFilter = (index: number) => {
    const updatedFilters = filters.filter((_, i) => i !== index);
    setFilters(updatedFilters);
    
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.delete("filter");
    updatedFilters.forEach(f => {
      currentUrl.searchParams.append("filter", `${f.property}:${f.operator}:${f.value}`);
    });
    currentUrl.searchParams.set("page", "1");
    
    router.push(currentUrl.pathname + currentUrl.search);
  };

  const handleClearFilters = () => {
    setFilters([]);
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.delete("filter");
    currentUrl.searchParams.set("page", "1");
    router.push(currentUrl.pathname + currentUrl.search);
  };

  // Download filtered data as CSV
  const downloadFilteredData = () => {
    if (!datastoreData?.results || datastoreData.results.length === 0) return;

    // Get column headers
    const headers = columns.join(",");
    
    // Convert data rows to CSV
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = datastoreData.results.map((row: any) => {
      return columns.map(col => {
        const value = row[col];
        // Escape quotes and wrap in quotes if contains comma or quote
        const stringValue = String(value ?? "");
        if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      }).join(",");
    }).join("\n");

    const csv = `${headers}\n${rows}`;
    
    // Create download link
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${resource?.title || "filtered-data"}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resource = dataset?.distribution?.find((d) => d.identifier === resourceId);

  if (datasetLoading || datastoreLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  // Only show error if there's no datastore data structure at all
  if (error || !datastoreData || !datastoreData.results) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Preview Not Available</CardTitle>
              <CardDescription>
                This resource doesn&apos;t have a datastore or the preview cannot be loaded.
                {resource?.format && ` ${resource.format.toUpperCase()} files may not support preview.`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {resource?.downloadURL && (
                  <div>
                    <p className="text-base mb-2">You can download this resource directly:</p>
                    <Button asChild>
                      <a
                        href={resource.downloadURL}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Download {resource.format?.toUpperCase() || 'File'}
                      </a>
                    </Button>
                  </div>
                )}
                <Button asChild variant="outline">
                  <Link href={`/datasets/${datasetId}`}>Back to Dataset</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const columns = datastoreData.schema?.[resourceId]
    ? Object.keys(datastoreData.schema[resourceId].fields)
    : [];
  const totalRecords = typeof datastoreData.count === 'number' 
    ? datastoreData.count 
    : parseInt(datastoreData.count || "0", 10);
  const totalPages = Math.ceil(totalRecords / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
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
          <Link href={`/datasets/${datasetId}`} className="hover:text-foreground">
            {dataset?.title}
          </Link>
          {" / "}
          <span className="text-foreground">Preview</span>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            {resource?.title || "Resource Preview"}
          </h1>
          {resource?.description && (
            <p className="text-lg text-muted-foreground">{resource.description}</p>
          )}
        </div>

        {/* Info Card */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <div className="text-base">
                Showing records {offset + 1} - {Math.min(offset + limit, totalRecords)} of {totalRecords.toLocaleString()}
              </div>
              <div className="flex gap-2">
                <Button asChild variant="outline">
                  <Link href={`/datasets/${datasetId}`}>Back to Dataset</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/datasets/${datasetId}/visualize/${resourceId}`}>Visualize Data</Link>
                </Button>
                <Button 
                  onClick={downloadFilteredData}
                  disabled={filters.length === 0}
                  variant={filters.length === 0 ? "secondary" : "default"}
                >
                  Download Filtered Data
                </Button>
                {resource?.downloadURL && (
                  <Button asChild>
                    <a
                      href={resource.downloadURL}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Download Full Dataset
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters Section */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Filters</CardTitle>
              {filters.length > 0 && (
                <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                  Clear All
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {/* Active Filters */}
            {filters.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {filters.map((filter, index) => (
                  <Badge key={index} variant="secondary" className="px-3 py-1.5 text-sm">
                    {filter.property} {filter.operator} &quot;{filter.value}&quot;
                    <button
                      onClick={() => handleRemoveFilter(index)}
                      className="ml-2 hover:text-foreground"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            {/* Add Filter Form */}
            {!showFilterForm && columns.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilterForm(true)}
              >
                + Add Filter
              </Button>
            )}

            {showFilterForm && columns.length > 0 && (
              <div className="border rounded-lg p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Column</label>
                    <Select
                      value={newFilter.property || undefined}
                      onValueChange={(value) =>
                        setNewFilter({ ...newFilter, property: value })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select column" />
                      </SelectTrigger>
                      <SelectContent>
                        {columns.map((column) => (
                          <SelectItem key={column} value={column}>
                            {column}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">Operator</label>
                    <Select
                      value={newFilter.operator}
                      onValueChange={(value) =>
                        setNewFilter({ ...newFilter, operator: value })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="=">Equals (=)</SelectItem>
                        <SelectItem value="!=">Not Equals (≠)</SelectItem>
                        <SelectItem value=">">Greater Than (&gt;)</SelectItem>
                        <SelectItem value="<">Less Than (&lt;)</SelectItem>
                        <SelectItem value=">=">Greater or Equal (≥)</SelectItem>
                        <SelectItem value="<=">Less or Equal (≤)</SelectItem>
                        <SelectItem value="LIKE">Contains (LIKE)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">Value</label>
                    <Input
                      placeholder="Enter value"
                      value={newFilter.value}
                      onChange={(e) =>
                        setNewFilter({ ...newFilter, value: e.target.value })
                      }
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-end gap-2">
                    <Button 
                      onClick={handleAddFilter} 
                      size="sm"
                      disabled={!newFilter.property || !newFilter.value}
                    >
                      Add
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowFilterForm(false);
                        setNewFilter({ property: "", value: "", operator: "=" });
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card className="mb-6">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12 text-center">#</TableHead>
                    {columns.map((column) => (
                      <TableHead key={column} className="min-w-[150px]">
                        <button
                          onClick={() => handleSort(column)}
                          className="flex items-center gap-1 hover:text-foreground transition-colors font-medium w-full text-left"
                        >
                          <span>{column}</span>
                          {sortColumn === column && (
                            <span className="text-blue-600">
                              {sortOrder === "asc" ? "↑" : "↓"}
                            </span>
                          )}
                          {sortColumn !== column && (
                            <span className="text-muted-foreground opacity-50">↕</span>
                          )}
                        </button>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {datastoreData.results && datastoreData.results.length === 0 ? (
                    <TableRow>
                      <TableCell 
                        colSpan={columns.length + 1} 
                        className="text-center py-12 text-muted-foreground"
                      >
                        No results found. Try adjusting your filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    datastoreData.results?.map((row, rowIndex) => (
                      <TableRow key={rowIndex}>
                        <TableCell className="text-center text-muted-foreground">
                          {offset + rowIndex + 1}
                        </TableCell>
                        {columns.map((column) => (
                          <TableCell key={`${rowIndex}-${column}`}>
                            {row[column] !== null && row[column] !== undefined
                              ? String(row[column])
                              : "—"}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Pagination */}
        {totalPages > 1 && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="text-base text-muted-foreground">
                  Page {page} of {totalPages}
                </div>
                <div className="flex gap-2">
                  <Button
                    asChild
                    variant="outline"
                    disabled={!hasPrevPage}
                  >
                    {hasPrevPage ? (
                      <Link href={`/datasets/${datasetId}/preview/${resourceId}?page=${page - 1}`}>
                        Previous
                      </Link>
                    ) : (
                      <span>Previous</span>
                    )}
                  </Button>
                  
                  {/* Page numbers */}
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNum}
                          asChild={pageNum !== page}
                          variant={pageNum === page ? "default" : "outline"}
                          size="sm"
                          disabled={pageNum === page}
                        >
                          {pageNum === page ? (
                            <span>{pageNum}</span>
                          ) : (
                            <Link href={`/datasets/${datasetId}/preview/${resourceId}?page=${pageNum}`}>
                              {pageNum}
                            </Link>
                          )}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    asChild
                    variant="outline"
                    disabled={!hasNextPage}
                  >
                    {hasNextPage ? (
                      <Link href={`/datasets/${datasetId}/preview/${resourceId}?page=${page + 1}`}>
                        Next
                      </Link>
                    ) : (
                      <span>Next</span>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
