
import React, { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { X, List, Loader2 } from "lucide-react";

export default function TableOfContents({ book, onClose, onPageSelect }) {
  const [tableOfContents, setTableOfContents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const extractOutlineItems = async (items, pdf, level = 1) => {
    const toc = [];
    
    for (const item of items) {
      try {
        // Get page number from destination
        let pageNum = 1;
        if (item.dest) {
          const dest = await pdf.getDestination(item.dest);
          if (dest && dest[0]) {
            const pageRef = dest[0];
            pageNum = await pdf.getPageIndex(pageRef) + 1;
          }
        }
        
        toc.push({
          title: item.title || 'Untitled',
          page: pageNum,
          level: Math.min(level, 3) // Limit nesting to 3 levels
        });
        
        // Recursively process children
        if (item.items && item.items.length > 0) {
          const childItems = await extractOutlineItems(item.items, pdf, level + 1);
          toc.push(...childItems);
        }
      } catch (itemError) {
        console.warn('Error processing TOC item:', itemError);
      }
    }
    
    return toc;
  };

  const extractHeadingsFromPages = async (pdf) => {
    const toc = [];
    const maxPagesToScan = Math.min(10, pdf.numPages); // Scan first 10 pages max
    
    for (let i = 1; i <= maxPagesToScan; i++) {
      try {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        // Look for potential headings (text items that are larger or bold)
        const potentialHeadings = textContent.items
          .filter(item => 
            item.str.length > 3 && 
            item.str.length < 100 &&
            (item.height > 12 || item.fontName?.includes('Bold'))
          )
          .slice(0, 2); // Max 2 headings per page
        
        potentialHeadings.forEach(heading => {
          toc.push({
            title: heading.str.trim(),
            page: i,
            level: heading.height > 16 ? 1 : 2
          });
        });
      } catch (pageError) {
        console.warn(`Error extracting headings from page ${i}:`, pageError);
      }
    }
    
    // If no headings found, create simple page-based TOC
    if (toc.length === 0) {
      const sections = 5;
      for (let i = 0; i < sections; i++) {
        const page = Math.floor((pdf.numPages / sections) * i) + 1;
        toc.push({
          title: `Section ${i + 1}`,
          page: page,
          level: 1
        });
      }
    }
    
    return toc.slice(0, 20); // Limit to 20 items
  };

  const extractTOC = useCallback(async () => {
    if (!book.file_url || !window.pdfjsLib) {
      // Fallback to sample TOC
      setTableOfContents([
        { title: "Introduction", page: 1, level: 1 },
        { title: "Chapter 1", page: 5, level: 1 },
        { title: "Chapter 2", page: 15, level: 1 },
        { title: "Chapter 3", page: 25, level: 1 },
        { title: "Conclusion", page: Math.max(1, book.total_pages - 5), level: 1 }
      ]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const loadingTask = window.pdfjsLib.getDocument(book.file_url);
      const pdf = await loadingTask.promise;
      
      // Try to extract outline (bookmarks) from PDF
      const outline = await pdf.getOutline();
      
      if (outline && outline.length > 0) {
        const toc = await extractOutlineItems(outline, pdf);
        setTableOfContents(toc);
      } else {
        // Fallback: Extract potential headings from first few pages
        const toc = await extractHeadingsFromPages(pdf);
        setTableOfContents(toc);
      }
    } catch (err) {
      console.error('Error extracting TOC:', err);
      setError('Could not extract table of contents');
      // Fallback TOC
      setTableOfContents([
        { title: "Page 1", page: 1, level: 1 },
        { title: "Page " + Math.floor(book.total_pages * 0.25), page: Math.floor(book.total_pages * 0.25), level: 1 },
        { title: "Page " + Math.floor(book.total_pages * 0.5), page: Math.floor(book.total_pages * 0.5), level: 1 },
        { title: "Page " + Math.floor(book.total_pages * 0.75), page: Math.floor(book.total_pages * 0.75), level: 1 },
        { title: "Page " + book.total_pages, page: book.total_pages, level: 1 }
      ]);
    }
    
    setIsLoading(false);
  }, [book.file_url, book.total_pages]);

  useEffect(() => {
    extractTOC();
  }, [extractTOC]);

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden sm:block w-80 h-full bg-background border-l border-border shadow-xl z-30">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <List className="w-5 h-5 text-accent" />
            Table of Contents
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[calc(100vh-80px)]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center space-y-2">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-accent" />
                <p className="text-sm text-secondary">Extracting table of contents...</p>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-sm text-secondary">{error}</p>
            </div>
          ) : (
            <div className="space-y-1">
              {tableOfContents.map((item, index) => (
                <button
                  key={index}
                  onClick={() => onPageSelect(item.page)}
                  className={`w-full text-left p-3 rounded-lg hover:bg-muted transition-colors duration-200 ${
                    item.level === 1 ? 'font-medium' : 'text-sm text-secondary'
                  }`}
                  style={{ paddingLeft: `${12 + (item.level - 1) * 16}px` }}
                >
                  <div className="flex justify-between items-center">
                    <span className="line-clamp-2">{item.title}</span>
                    <span className="text-xs text-secondary ml-2 flex-shrink-0">
                      {item.page}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Full Screen Overlay */}
      <div className="sm:hidden fixed inset-0 z-50 bg-background">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <List className="w-5 h-5 text-accent" />
            Table of Contents
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 overflow-y-auto pb-safe">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center space-y-2">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-accent" />
                <p className="text-sm text-secondary">Extracting table of contents...</p>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-sm text-secondary">{error}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tableOfContents.map((item, index) => (
                <button
                  key={index}
                  onClick={() => onPageSelect(item.page)}
                  className={`w-full text-left p-4 rounded-lg hover:bg-muted transition-colors duration-200 active:bg-accent/10 ${
                    item.level === 1 ? 'font-medium text-base' : 'text-sm text-secondary ml-4'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="line-clamp-2 pr-2">{item.title}</span>
                    <span className="text-sm text-secondary flex-shrink-0 bg-muted px-2 py-1 rounded">
                      {item.page}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
