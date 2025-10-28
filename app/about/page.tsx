import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-5xl font-bold mb-8">About This Data Catalog</h1>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">What is DKAN?</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-base max-w-none text-base">
              <p>
                DKAN is an open-source data management platform designed to help governments and
                organizations publish and share open data. This catalog is powered by DKAN and
                built with modern web technologies.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Technology Stack</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-2 text-base">
                <li>
                  <strong>Frontend:</strong> Next.js 14 with App Router, React 18, TypeScript
                </li>
                <li>
                  <strong>Styling:</strong> Tailwind CSS 4.0 + Shadcn/ui components
                </li>
                <li>
                  <strong>Data Fetching:</strong> TanStack Query (React Query)
                </li>
                <li>
                  <strong>Data Visualization:</strong> Recharts for interactive charts and graphs
                </li>
                <li>
                  <strong>Backend:</strong> DKAN REST API (Drupal 10)
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Features</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-2 text-base">
                <li>Search and browse datasets with advanced filtering</li>
                <li>Faceted search by topics, tags, and publishers</li>
                <li>Detailed dataset pages with metadata and resources</li>
                <li>Interactive data preview with sorting, filtering, and pagination</li>
                <li>Data visualization with customizable line and bar charts</li>
                <li>Multi-series chart support for comparing multiple data columns</li>
                <li>Download filtered data as CSV files</li>
                <li>Responsive design for mobile and desktop</li>
                <li>Type-safe API integration with TypeScript</li>
                <li>Optimistic loading and caching with React Query</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Get Started</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none">
              <p>
                Explore the catalog by browsing topics on the home page, or use the search
                functionality to find specific datasets. Each dataset includes detailed metadata,
                downloadable resources, and contact information.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
