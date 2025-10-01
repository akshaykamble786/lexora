import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { BookOpen, User, Clock } from "lucide-react";

export default function RecentReading({ books }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {books.map((book) => (
        <Link key={book.id} to={createPageUrl(`Reader?bookId=${book.id}`)}>
          <Card className="group hover:shadow-lg transition-all duration-200 cursor-pointer border-border hover:border-accent/20">
            <CardContent className="p-4">
              <div className="flex gap-4">
                <div className="w-16 h-20 bg-gradient-to-br from-accent/20 to-accent/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  {book.cover_image ? (
                    <img 
                      src={book.cover_image} 
                      alt={book.title}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <BookOpen className="w-6 h-6 text-accent/70" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-accent transition-colors">
                    {book.title}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-secondary">
                    <User className="w-3 h-3" />
                    <span className="line-clamp-1">{book.author}</span>
                  </div>
                  <div className="space-y-1">
                    <Progress 
                      value={book.completion_percentage} 
                      className="h-2"
                    />
                    <div className="flex justify-between text-xs text-secondary">
                      <span>{Math.round(book.completion_percentage)}% complete</span>
                      <span>Page {book.current_page} of {book.total_pages}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}