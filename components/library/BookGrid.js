import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { BookOpen, User } from "lucide-react";
import { motion } from "framer-motion";

export default function BookGrid({ books }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {books.map((book, index) => (
        <motion.div
          key={book.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Link to={createPageUrl(`Reader?bookId=${book.id}`)}>
            <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-border hover:border-accent/20 overflow-hidden h-full">
              <div className="aspect-[3/4] bg-gradient-to-br from-accent/20 to-accent/10 relative overflow-hidden">
                {book.cover_image ? (
                  <img 
                    src={book.cover_image} 
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent/20 to-accent/30">
                    <BookOpen className="w-12 h-12 sm:w-16 sm:h-16 text-accent/70" />
                  </div>
                )}
                {book.completion_percentage > 0 && (
                  <Badge className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-accent/90 text-white text-xs">
                    {Math.round(book.completion_percentage)}%
                  </Badge>
                )}
              </div>
              <CardContent className="p-3 sm:p-4 space-y-2 sm:space-y-3 flex-1">
                <div>
                  <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-accent transition-colors duration-200 text-sm sm:text-base">
                    {book.title}
                  </h3>
                  <div className="flex items-center gap-1 text-xs sm:text-sm text-secondary mt-1">
                    <User className="w-3 h-3" />
                    <span className="line-clamp-1">{book.author}</span>
                  </div>
                </div>
                
                {book.completion_percentage > 0 && (
                  <div className="space-y-2">
                    <Progress 
                      value={book.completion_percentage} 
                      className="h-1.5 sm:h-2"
                    />
                    <div className="flex justify-between text-xs text-secondary">
                      <span>Page {book.current_page}</span>
                      <span>{book.total_pages} pages</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}