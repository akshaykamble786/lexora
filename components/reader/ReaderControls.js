import React from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ChevronLeft, ChevronRight, Moon, Sun, List, Search, Sparkles, Menu } from "lucide-react";

export default function ReaderControls({ 
  currentPage, 
  totalPages, 
  theme, 
  onPageChange, 
  onThemeToggle,
  onShowTOC,
  onShowSearch,
  onShowAI
}) {
  return (
    <>
      {/* Desktop Controls */}
      <div className={`hidden sm:flex absolute bottom-6 left-1/2 transform -translate-x-1/2 items-center gap-2 px-4 py-3 rounded-xl shadow-lg border transition-colors duration-300 z-20 ${
        theme === 'dark' 
          ? 'bg-slate-800/95 border-slate-600' 
          : 'bg-white/95 border-gray-200'
      } backdrop-blur-sm`}>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="h-8 w-8 relative z-30"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        <div className="flex flex-col items-center gap-2">
          <span className={`px-3 py-1 text-sm font-medium ${
            theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
          }`}>
            {currentPage} / {totalPages}
          </span>
          
          {/* Page Slider */}
          <div className="w-32">
            <Slider
              value={[currentPage]}
              min={1}
              max={totalPages}
              step={1}
              onValueChange={([value]) => onPageChange(value)}
              className="w-full"
            />
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="h-8 w-8 relative z-30"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>

        <div className={`w-px h-8 mx-2 ${
          theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'
        }`} />

        <Button
          variant="ghost"
          size="icon"
          onClick={onShowTOC}
          className="h-8 w-8 relative z-30"
          title="Table of Contents"
        >
          <List className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onShowSearch}
          className="h-8 w-8 relative z-30"
          title="Search"
        >
          <Search className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onShowAI}
          className="h-8 w-8 text-accent relative z-30"
          title="AI Features"
        >
          <Sparkles className="w-4 h-4" />
        </Button>

        <div className={`w-px h-8 mx-2 ${
          theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'
        }`} />

        <Button
          variant="ghost"
          size="icon"
          onClick={onThemeToggle}
          className="h-8 w-8 relative z-30"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className={`sm:hidden fixed bottom-0 left-0 right-0 border-t transition-colors duration-300 z-20 ${
        theme === 'dark' 
          ? 'bg-slate-800/95 border-slate-600' 
          : 'bg-white/95 border-gray-200'
      } backdrop-blur-sm`}>
        <div className="flex items-center justify-around p-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="h-10 w-10"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={onShowTOC}
            className="h-10 w-10"
            title="Table of Contents"
          >
            <List className="w-5 h-5" />
          </Button>

          <div className="text-center">
            <span className={`text-xs font-medium block ${
              theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
            }`}>
              {currentPage} / {totalPages}
            </span>
            <div className="w-16 h-1 bg-gray-200 dark:bg-slate-600 rounded-full mt-1">
              <div 
                className="h-full bg-accent rounded-full transition-all duration-300"
                style={{ width: `${(currentPage / totalPages) * 100}%` }}
              />
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onShowSearch}
            className="h-10 w-10"
            title="Search"
          >
            <Search className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="h-10 w-10"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Page Slider for Mobile */}
        <div className="px-4 pb-2">
          <Slider
            value={[currentPage]}
            min={1}
            max={totalPages}
            step={1}
            onValueChange={([value]) => onPageChange(value)}
            className="w-full"
          />
        </div>

        {/* Secondary Mobile Actions */}
        <div className="flex items-center justify-center gap-4 pb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onShowAI}
            className="text-accent flex items-center gap-1"
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-xs">AI</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onThemeToggle}
            className="flex items-center gap-1"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="text-xs">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </Button>
        </div>
      </div>
    </>
  );
}