import React, { useState, useEffect, useCallback } from "react";
import { Book } from "@/entities/Book";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

import PDFViewer from "../components/reader/PDFViewer";
import ReaderControls from "../components/reader/ReaderControls";
import ProgressTracker from "../components/reader/ProgressTracker";
import TableOfContents from "../components/reader/TableOfContents";
import SearchOverlay from "../components/reader/SearchOverlay";
import AIFeatures from "../components/reader/AIFeatures";
import WordDefinition from "../components/reader/WordDefinition";

export default function Reader() {
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [showTOC, setShowTOC] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);
  const [theme, setTheme] = useState('light');
  const [currentPageText, setCurrentPageText] = useState("");

  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get('bookId');

  const loadBook = useCallback(async () => {
    if (bookId) {
      setIsLoading(true);
      try {
        const bookData = await Book.get(bookId);
        setBook(bookData);
        setCurrentPage(bookData.current_page || 1);
        setTheme(bookData.reading_settings?.theme || 'light');
      } catch (error) {
        console.error('Error loading book:', error);
        navigate(createPageUrl('Library'));
      }
      setIsLoading(false);
    }
  }, [bookId, navigate]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  const updateProgress = useCallback(async (page) => {
    if (!book || page === book.current_page) return;
    
    const completion = Math.round((page / book.total_pages) * 100);
    setCurrentPage(page);
    
    try {
      await Book.update(book.id, {
        current_page: page,
        completion_percentage: completion
      });
      setBook(prev => ({ ...prev, current_page: page, completion_percentage: completion }));
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  }, [book]);

  const toggleTheme = useCallback(async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    
    if (book) {
      try {
        await Book.update(book.id, {
          reading_settings: {
            ...book.reading_settings,
            theme: newTheme
          }
        });
      } catch (error) {
        console.error('Error updating theme:', error);
      }
    }
  }, [book, theme]);

  const handleWordSelect = (word, position) => {
    setSelectedWord({ word, position });
  };

  const handlePageTextExtracted = useCallback((text) => {
    setCurrentPageText(text);
  }, []);
  
  const onAISave = useCallback((updatedAIContent) => {
    setBook(prev => ({...prev, ai_content: updatedAIContent}));
  }, []);

  const closeOverlays = (e) => {
    if (e.target === e.currentTarget) {
      setShowTOC(false);
      setShowAI(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Book not found</h2>
          <Button onClick={() => navigate(createPageUrl('Library'))}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Library
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <div className="flex h-screen">
        <div className="flex-1 flex flex-col">
          <ProgressTracker 
            book={book}
            currentPage={currentPage}
            onBack={() => navigate(createPageUrl('Library'))}
          />
          
          <div className="flex-1 relative" onClick={closeOverlays}>
            <PDFViewer
              book={book}
              currentPage={currentPage}
              theme={theme}
              onPageChange={updateProgress}
              onWordSelect={handleWordSelect}
              onPageTextExtracted={handlePageTextExtracted}
            />
            
            <ReaderControls
              currentPage={currentPage}
              totalPages={book.total_pages}
              theme={theme}
              onPageChange={updateProgress}
              onThemeToggle={toggleTheme}
              onShowTOC={() => setShowTOC(true)}
              onShowSearch={() => setShowSearch(true)}
              onShowAI={() => setShowAI(true)}
            />
          </div>
        </div>

        {showTOC && (
          <TableOfContents
            book={book}
            onClose={() => setShowTOC(false)}
            onPageSelect={(page) => {
              updateProgress(page);
              setShowTOC(false);
            }}
          />
        )}

        {showAI && (
          <AIFeatures
            book={book}
            currentPage={currentPage}
            currentPageText={currentPageText}
            onClose={() => setShowAI(false)}
            onSave={onAISave}
          />
        )}
      </div>

      {showSearch && (
        <SearchOverlay
          book={book}
          onClose={() => setShowSearch(false)}
          onPageSelect={(page) => {
            updateProgress(page);
            setShowSearch(false);
          }}
        />
      )}

      {selectedWord && (
        <WordDefinition
          word={selectedWord.word}
          position={selectedWord.position}
          onClose={() => setSelectedWord(null)}
        />
      )}
    </div>
  );
}