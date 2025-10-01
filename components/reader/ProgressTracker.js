import React from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, MoreHorizontal } from "lucide-react";

export default function ProgressTracker({ book, currentPage, onBack }) {
  return (
    <div className="bg-[#0f0f1a] text-slate-50 px-4 py-3 border-b border-border sm:px-6 sm:py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <Button variant="ghost" size="icon" onClick={onBack} className="flex-shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="font-semibold text-foreground text-sm sm:text-base line-clamp-1 mb-1">
              {book.title}
            </h1>
            <p className="text-xs sm:text-sm text-secondary line-clamp-1">{book.author}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          {/* Mobile Progress */}
          <div className="sm:hidden text-right">
            <p className="text-xs font-medium text-foreground">
              {Math.round(book.completion_percentage)}%
            </p>
            <div className="w-12 mt-1">
              <Progress value={book.completion_percentage} className="h-1" />
            </div>
          </div>

          {/* Desktop Progress */}
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-foreground">
              {Math.round(book.completion_percentage)}% Complete
            </p>
            <p className="text-xs text-secondary">
              Page {currentPage} of {book.total_pages}
            </p>
          </div>
          <div className="hidden sm:block w-32">
            <Progress value={book.completion_percentage} className="h-2" />
          </div>
        </div>
      </div>
    </div>);

}