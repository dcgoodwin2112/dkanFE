import Link from "next/link";
import { Button } from "./ui/button";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center px-4">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <span className="font-bold text-2xl text-blue-600">DKAN</span>
          </Link>
          <nav className="flex items-center space-x-6 text-base font-medium">
            <Link
              href="/"
              className="transition-colors hover:text-foreground/80 text-foreground/80"
            >
              Home
            </Link>
            <Link
              href="/search"
              className="transition-colors hover:text-foreground/80 text-foreground/80"
            >
              Search
            </Link>
            <Link
              href="/about"
              className="transition-colors hover:text-foreground/80 text-foreground/80"
            >
              About
            </Link>
          </nav>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <Button asChild variant="outline" size="default">
            <Link href="/search">Browse Datasets</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
