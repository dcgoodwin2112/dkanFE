"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useDataset, useDatastoreResource } from "@/lib/dkan/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

interface SeriesConfig {
  id: string;
  column: string;
  label: string;
  color: string;
}

const CHART_COLORS = [
  "#3b82f6", // blue
  "#ef4444", // red
  "#10b981", // green
  "#f59e0b", // amber
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316", // orange
];

export default function VisualizePage() {
  const params = useParams();
  const datasetId = params.id as string;
  const resourceId = params.resourceId as string;

  const [chartType, setChartType] = useState<"line" | "bar">("line");
  const [xColumn, setXColumn] = useState<string>("");
  const [series, setSeries] = useState<SeriesConfig[]>([]);

  const { data: dataset, isLoading: datasetLoading } = useDataset(datasetId);
  const { data: datastoreData, isLoading: datastoreLoading, error } = useDatastoreResource(
    resourceId,
    100,
    0
  );

  // Get columns from schema
  const columns = useMemo(() => {
    if (!datastoreData?.schema || !resourceId) return [];
    const schema = datastoreData.schema[resourceId];
    return schema ? Object.keys(schema.fields) : [];
  }, [datastoreData, resourceId]);

  // Auto-initialize when data loads
  useEffect(() => {
    if (columns.length > 0 && !xColumn && series.length === 0) {
      queueMicrotask(() => {
        setXColumn(columns[0]);
        if (columns.length > 1) {
          setSeries([{
            id: "series-1",
            column: columns[1],
            label: columns[1],
            color: CHART_COLORS[0]
          }]);
        }
      });
    }
  }, [columns, xColumn, series.length]);

  // Add a series
  const addSeries = () => {
    const availableColumns = columns.filter(col => 
      col !== xColumn && !series.find(s => s.column === col)
    );
    
    if (availableColumns.length > 0) {
      const nextColor = CHART_COLORS[series.length % CHART_COLORS.length];
      const availableColumn = availableColumns[0];
      
      setSeries([...series, {
        id: `series-${Date.now()}`,
        column: availableColumn,
        label: availableColumn,
        color: nextColor
      }]);
    }
  };

  // Remove a series
  const removeSeries = (id: string) => {
    setSeries(series.filter(s => s.id !== id));
  };

  // Update series
  const updateSeries = (id: string, updates: Partial<SeriesConfig>) => {
    setSeries(series.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  // Transform data for Recharts - single flat object per x-axis value
  const chartData = useMemo(() => {
    if (!datastoreData?.results || !xColumn || series.length === 0) {
      return [];
    }

    const results = datastoreData.results.slice(0, 50);

    // Create format: [{ name: 'x1', series1: 10, series2: 20 }, ...]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return results.map((row: any) => {
      const xVal = String(row[xColumn] || "Unknown");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dataPoint: Record<string, any> = { name: xVal };
      
      // Add each series as a property
      series.forEach(s => {
        const val = row[s.column];
        const num = parseFloat(String(val || "0").replace(/[^0-9.-]/g, ""));
        dataPoint[s.column] = isNaN(num) ? 0 : num;
      });
      
      return dataPoint;
    });
  }, [datastoreData, xColumn, series]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const resource = dataset?.distribution?.find((d: any) => d.identifier === resourceId);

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

  if (error || !dataset || !datastoreData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardContent className="py-12">
              <p className="text-2xl text-muted-foreground text-center">
                Error loading data
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const availableYColumns = columns.filter(col => 
    col !== xColumn && !series.find(s => s.column === col)
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 text-base text-muted-foreground mb-2">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <span>/</span>
            <Link href={`/datasets/${datasetId}`} className="hover:text-foreground">
              {dataset.title}
            </Link>
            <span>/</span>
            <span className="text-foreground">Visualize</span>
          </div>
          <h1 className="text-4xl font-bold mb-2">{resource?.title || "Data Visualization"}</h1>
          {resource?.description && (
            <p className="text-lg text-muted-foreground">{resource.description}</p>
          )}
        </div>

        {/* Navigation Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-2">
              <Button asChild variant="outline">
                <Link href={`/datasets/${datasetId}`}>Back to Dataset</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/datasets/${datasetId}/preview/${resourceId}`}>View Table</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Configuration Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Chart Configuration</CardTitle>
            <CardDescription>Configure your chart visualization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Chart Type */}
            <div>
              <label className="text-sm font-medium block mb-2">Chart Type</label>
              <Select value={chartType} onValueChange={(val: "line" | "bar") => setChartType(val)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="line">Line Chart</SelectItem>
                  <SelectItem value="bar">Bar Chart</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* X-Axis Column */}
            <div>
              <label className="text-sm font-medium block mb-2">X-Axis (Categories)</label>
              <Select value={xColumn} onValueChange={setXColumn}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select X-axis column" />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((col) => (
                    <SelectItem key={col} value={col}>
                      {col}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Series Configuration */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Data Series (Y-Axis)</label>
                {availableYColumns.length > 0 && series.length < 8 && (
                  <Button onClick={addSeries} variant="outline" size="sm">
                    + Add Series
                  </Button>
                )}
              </div>

              {series.length === 0 ? (
                <Card className="bg-muted/50">
                  <CardContent className="py-8">
                    <p className="text-center text-muted-foreground">
                      No data series added. Click &quot;Add Series&quot; to begin.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {series.map((s) => (
                    <Card key={s.id}>
                      <CardContent className="py-4">
                        <div className="flex items-center gap-4">
                          <div className="flex-1 grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-xs font-medium mb-1 block">Column</label>
                              <Select
                                value={s.column}
                                onValueChange={(val) => updateSeries(s.id, { column: val, label: val })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {columns
                                    .filter(col => col !== xColumn)
                                    .map((col) => (
                                      <SelectItem key={col} value={col}>
                                        {col}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="text-xs font-medium mb-1 block">Label</label>
                              <input
                                type="text"
                                value={s.label}
                                onChange={(e) => updateSeries(s.id, { label: e.target.value })}
                                className="w-full px-3 py-2 border rounded-md text-sm"
                              />
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-8 h-8 rounded border-2"
                              style={{ backgroundColor: s.color }}
                            />
                            {series.length > 1 && (
                              <Button
                                onClick={() => removeSeries(s.id)}
                                variant="ghost"
                                size="sm"
                              >
                                ✕
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Chart Display */}
        {chartData.length === 0 || series.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <p className="text-lg">No data available for visualization.</p>
              <p className="text-base mt-2">Please add data series and ensure the data contains numeric values.</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {chartType === "line" ? "Line Chart" : "Bar Chart"}
              </CardTitle>
              <CardDescription>
                {series.map(s => s.label).join(", ")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full" style={{ height: "500px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === "line" ? (
                    <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip />
                      <Legend wrapperStyle={{ paddingTop: "20px" }} />
                      {series.map((s) => (
                        <Line
                          key={s.id}
                          type="monotone"
                          dataKey={s.column}
                          name={s.label}
                          stroke={s.color}
                          strokeWidth={3}
                          dot={{ r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      ))}
                    </LineChart>
                  ) : (
                    <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip />
                      <Legend wrapperStyle={{ paddingTop: "20px" }} />
                      {series.map((s) => (
                        <Bar
                          key={s.id}
                          dataKey={s.column}
                          name={s.label}
                          fill={s.color}
                        />
                      ))}
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
