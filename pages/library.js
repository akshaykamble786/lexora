import React, { useState, useEffect } from "react";
import { Book } from "@/entities/Book";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, BookOpen, Clock, Plus } from "lucide-react";

import BookUpload from "../components/library/BookUpload";
import BookGrid from "../components/library/BookGrid";
import RecentReading from "../components/library/RecentReading";

export default function Library() {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    setIsLoading(true);
    try {
      const bookList = await Book.list('-updated_date');
      setBooks(bookList);
    } catch (error) {
      console.error('Error loading books:', error);
    }
    setIsLoading(false);
  };

  const handleBookUploaded = () => {
    setShowUpload(false);
    loadBooks();
  };

  const recentBooks = books.filter((book) => book.current_page > 1).slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-[#0f0f1a] mx-auto p-4 max-w-7xl sm:p-6 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2">
              Your Library
            </h1>
            <p className="text-secondary text-base sm:text-lg">
              Continue reading or discover something new
            </p>
          </div>
          <Button
            onClick={() => setShowUpload(true)}
            className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-white px-4 sm:px-6 py-3 rounded-xl shadow-lg transition-all duration-200">

            <Plus className="w-5 h-5 mr-2" />
            Add Book
          </Button>
        </div>

        {recentBooks.length > 0 &&
        <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-accent" />
              <h2 className="text-lg sm:text-xl font-semibold text-foreground">Continue Reading</h2>
            </div>
            <RecentReading books={recentBooks} />
          </div>
        }

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-accent" />
            <h2 className="text-lg sm:text-xl font-semibold text-foreground">All Books</h2>
          </div>
          
          {isLoading ?
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {Array(8).fill(0).map((_, i) =>
            <Card key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-muted rounded-t-lg" />
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded mb-2" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                  </CardContent>
                </Card>
            )}
            </div> :
          books.length > 0 ?
          <BookGrid books={books} /> :

          <Card className="border-2 border-dashed border-border">
              <CardContent className="flex flex-col items-center justify-center py-12 sm:py-16 px-6 sm:px-8">
                <Upload className="w-12 h-12 sm:w-16 sm:h-16 text-secondary mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-2">No books yet</h3>
                <p className="text-secondary text-center mb-6 text-sm sm:text-base">
                  Upload your first PDF to start your reading journey
                </p>
                <Button
                onClick={() => setShowUpload(true)}
                className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-white px-4 sm:px-6 py-3 rounded-xl">

                  <Plus className="w-5 h-5 mr-2" />
                  Upload Book
                </Button>
              </CardContent>
            </Card>
          }
        </div>
      </div>

      {showUpload &&
      <BookUpload
        onClose={() => setShowUpload(false)}
        onBookUploaded={handleBookUploaded} />

      }
    </div>);

}