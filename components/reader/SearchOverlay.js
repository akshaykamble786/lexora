import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X, Loader2 } from "lucide-react";

export default function SearchOverlay({ book, onClose, onPageSelect }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [pdfDoc, setPdfDoc] = useState(null);

  useEffect(() => {
    const loadPdf = async () => {
      if (book.file_url && window.pdfjsLib) {
        try {
          const loadingTask = window.pdfjsLib.getDocument(book.file_url);
          const pdf = await loadingTask.promise;
          setPdfDoc(pdf);
        } catch (error) {
          console.error("Failed to load PDF for searching:", error);
        }
      }
    };
    loadPdf();
  }, [book.file_url]);

  const performSearch = async () => {
    if (!searchQuery.trim() || !pdfDoc) return;
    
    setIsSearching(true);
    setSearchResults([]);
    
    const results = [];
    const numPages = pdfDoc.numPages;

    for (let i = 1; i <= numPages; i++) {
      try {
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');

        if (pageText.toLowerCase().includes(searchQuery.toLowerCase())) {
          const contextIndex = pageText.toLowerCase().indexOf(searchQuery.toLowerCase());
          const context = pageText.substring(Math.max(0, contextIndex - 30), contextIndex + searchQuery.length + 30);
          results.push({
            page: i,
            context: `...${context}...`
          });
        }
      } catch (error) {
        console.error(`Error searching page ${i}:`, error);
      }
    }
    
    setSearchResults(results);
    setIsSearching(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      performSearch();
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-accent" />
            Search in {book.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 flex-grow flex flex-col min-h-0">
          <div className="flex gap-2">
            <Input
              placeholder="Enter search term..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <Button 
              onClick={performSearch}
              disabled={!searchQuery.trim() || isSearching || !pdfDoc}
              className="bg-accent hover:bg-accent/90 text-white"
            >
              {isSearching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
          </div>

          <div className="flex-grow overflow-y-auto space-y-3">
            {isSearching ? (
              <div className="text-center py-8 text-secondary">
                <Loader2 className="w-8 h-8 mx-auto mb-2 opacity-50 animate-spin" />
                <p>Searching...</p>
              </div>
            ) : searchResults.length > 0 ? (
              searchResults.map((result, index) => (
                <div
                  key={index}
                  onClick={() => onPageSelect(result.page)}
                  className="p-3 border border-border rounded-lg cursor-pointer hover:bg-muted transition-colors"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-accent">Page {result.page}</span>
                  </div>
                  <p className="text-sm text-secondary" dangerouslySetInnerHTML={{ __html: result.context.replace(new RegExp(searchQuery, 'gi'), `<strong class="text-foreground">${searchQuery}</strong>`) }} />
                </div>
              ))
            ) : searchQuery ? (
              <div className="text-center py-8 text-secondary">
                <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No results found for "{searchQuery}"</p>
              </div>
            ) : (
              <div className="text-center py-8 text-secondary">
                <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Enter a search term to find content in this book</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}