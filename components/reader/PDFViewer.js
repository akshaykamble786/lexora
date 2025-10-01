
import React, { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, RotateCw, Download } from "lucide-react";

export default function PDFViewer({ book, currentPage, theme, onPageChange, onWordSelect, onPageTextExtracted }) {
  const [isLoading, setIsLoading] = useState(true);
  const [scale, setScale] = useState(1.2);
  const [rotation, setRotation] = useState(0);
  const [pdfDoc, setPdfDoc] = useState(null);
  const canvasRef = useRef(null);
  const textLayerRef = useRef(null);
  const renderTaskRef = useRef(null);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [error, setError] = useState(null);
  const [actualNumPages, setActualNumPages] = useState(0);

  // Minimum swipe distance for page navigation
  const minSwipeDistance = 50;

  const loadPDF = useCallback(async () => {
    if (!book.file_url || !window.pdfjsLib) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const loadingTask = window.pdfjsLib.getDocument(book.file_url);
      const pdf = await loadingTask.promise;
      setPdfDoc(pdf);
      setActualNumPages(pdf.numPages);
      
      if (currentPage > pdf.numPages) {
        onPageChange(1);
        return;
      }
      
    } catch (err) {
      console.error('Error loading PDF:', err);
      setError('Failed to load PDF. Please try refreshing or re-uploading the file.');
      setIsLoading(false);
    }
  }, [book.file_url, currentPage, onPageChange]);

  // Load PDF.js library dynamically
  useEffect(() => {
    const loadPDFJS = async () => {
      if (!window.pdfjsLib) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
        script.onload = () => {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          loadPDF();
        };
        script.onerror = () => {
          setError('Failed to load PDF viewer. Please refresh the page.');
          setIsLoading(false);
        };
        document.head.appendChild(script);
      } else {
        loadPDF();
      }
    };
    loadPDFJS();
  }, [loadPDF]);

  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current) {
      if (pdfDoc) setIsLoading(false);
      return;
    }

    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel();
      } catch (cancelError) {
        console.warn('Error canceling render task:', cancelError);
      }
      renderTaskRef.current = null;
    }

    if (currentPage < 1 || currentPage > pdfDoc.numPages) {
      console.error(`Invalid page number: ${currentPage}. PDF has ${pdfDoc.numPages} pages.`);
      setError(`Page ${currentPage} does not exist. This PDF has ${pdfDoc.numPages} pages.`);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const page = await pdfDoc.getPage(currentPage);
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (!context) {
        throw new Error('Could not get canvas context');
      }
      
      let viewport = page.getViewport({ scale, rotation });
      
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      // Fill background before rendering PDF content
      // If dark mode is enabled, this background will also be inverted by the CSS filter
      context.fillStyle = theme === 'dark' ? '#1e293b' : '#ffffff'; 
      context.fillRect(0, 0, canvas.width, canvas.height);
      
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      
      renderTaskRef.current = page.render(renderContext);
      
      await renderTaskRef.current.promise;
      renderTaskRef.current = null;
      
      const textContentSource = await page.getTextContent();
      const textItems = textContentSource.items.map(item => item.str).join(' ');
      if (onPageTextExtracted) {
        onPageTextExtracted(textItems);
      }

      if (textLayerRef.current) {
        textLayerRef.current.innerHTML = '';
        textLayerRef.current.style.height = `${viewport.height}px`;
        textLayerRef.current.style.width = `${viewport.width}px`;
        
        if (window.pdfjsLib && typeof window.pdfjsLib.renderTextLayer === 'function') {
          await window.pdfjsLib.renderTextLayer({
            textContentSource,
            container: textLayerRef.current,
            viewport: viewport,
            textDivs: [], // This should be textSpans in newer versions, but textDivs is more compatible.
            enhanceTextSelection: true,
          }).promise;
        }
      }
      
    } catch (err) {
      renderTaskRef.current = null;
      if (err.name === 'RenderingCancelledException') {
        return;
      }
      console.error('Error rendering page:', err);
      setError('Failed to render page. Please try again.');
    }
    setIsLoading(false);
  }, [pdfDoc, currentPage, scale, rotation, theme, onPageTextExtracted]);

  useEffect(() => {
    return () => {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (pdfDoc) {
      renderPage();
    }
  }, [pdfDoc, currentPage, scale, rotation, theme, renderPage]);

  const handleDoubleClick = (e) => {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    
    // Only show definition for a single word
    if (selectedText && onWordSelect) {
      const wordCount = selectedText.split(/\s+/).filter(Boolean).length;
      if (wordCount === 1) { 
        onWordSelect(selectedText, { x: e.clientX, y: e.clientY });
      }
    }
  };

  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd || !actualNumPages || isLoading) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && currentPage < actualNumPages) {
      onPageChange(currentPage + 1);
    }
    if (isRightSwipe && currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleZoomIn = () => {
    if (!isLoading) {
      setScale(prev => Math.min(prev + 0.25, 4));
    }
  };

  const handleZoomOut = () => {
    if (!isLoading) {
      setScale(prev => Math.max(prev - 0.25, 0.5));
    }
  };

  const handleRotate = () => {
    if (!isLoading) {
      setRotation(prev => (prev + 90) % 360);
    }
  };

  const nextPage = () => {
    if (!isLoading && currentPage < (actualNumPages || book.total_pages)) {
      onPageChange(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (!isLoading && currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const totalPages = actualNumPages || book.total_pages;

  return (
    <div className="w-full h-full relative">
      <style>
        {`
          .pdf-dark-mode {
            filter: invert(1) hue-rotate(180deg);
          }
          .textLayer {
            position: absolute;
            left: 0;
            top: 0;
            right: 0;
            bottom: 0;
            overflow: hidden;
            opacity: 1; /* Make it visible for debugging, but transparent text */
            line-height: 1.0; /* Ensure text lines are close */
            transform-origin: 0% 0%;
            pointer-events: none; /* Allow selection to be handled by inner spans */
          }
          .textLayer > span {
            color: transparent;
            position: absolute;
            white-space: pre;
            cursor: text;
            transform-origin: 0% 0%;
            pointer-events: auto; /* Make spans selectable */
            -moz-user-select: text;
            -webkit-user-select: text;
            user-select: text;
          }
          /* This CSS ensures that if there's no text layer, we don't have a selection cursor bug */
          .textLayer::selection, .textLayer > span::selection {
            background: rgba(0, 0, 255, 0.3); /* Default blue selection */
          }
          .textLayer.dark > span::selection {
            background: rgba(147, 197, 253, 0.5); /* Light blue for dark theme */
          }
        `}
      </style>

      <div className={`absolute top-4 right-4 z-20 flex flex-wrap gap-2 p-2 rounded-lg shadow-lg transition-colors duration-300 ${
        theme === 'dark' ? 'bg-slate-800/95 border-slate-600' : 'bg-white/95 border-gray-200'
      } border backdrop-blur-sm`}>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleZoomOut}
          className="h-8 w-8"
          title="Zoom Out"
          disabled={isLoading}
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <span className={`px-2 py-1 text-xs font-medium rounded self-center ${
          theme === 'dark' ? 'text-slate-200' : 'text-gray-700'
        }`}>
          {Math.round(scale * 100)}%
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleZoomIn}
          className="h-8 w-8"
          title="Zoom In"
          disabled={isLoading}
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <div className={`w-px h-6 self-center ${
          theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'
        }`} />
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRotate}
          className="h-8 w-8"
          title="Rotate"
          disabled={isLoading}
        >
          <RotateCw className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          title="Download"
          onClick={() => window.open(book.file_url, '_blank')}
        >
          <Download className="w-4 h-4" />
        </Button>
      </div>

      <div 
        className={`w-full h-full transition-colors duration-300 ${
          theme === 'dark' ? 'bg-slate-900' : 'bg-gray-100'
        }`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="w-full h-full flex items-center justify-center p-2 sm:p-4 overflow-auto" onDoubleClick={handleDoubleClick}>
          {error ? (
            <div className="text-center space-y-4 max-w-md">
              <div className="text-red-500 text-lg">⚠️</div>
              <p className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-gray-600'}`}>
                {error}
              </p>
              <div className="space-y-2">
                <Button onClick={loadPDF} className="bg-accent hover:bg-accent/90 text-white">
                  Reload PDF
                </Button>
                {actualNumPages > 0 && currentPage !== 1 && (
                  <Button 
                    onClick={() => onPageChange(1)} 
                    variant="outline"
                    className="ml-2"
                  >
                    Go to Page 1
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div 
              className="relative" /* This is the key change: container just wraps, doesn't center */
            >
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center z-10">
                  <div className="text-center space-y-4 p-4 rounded-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto" />
                    <p className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-gray-600'}`}>
                      Loading page {currentPage} of {totalPages}...
                    </p>
                  </div>
                </div>
              )}
              <canvas
                ref={canvasRef}
                className={`max-w-full max-h-full shadow-2xl rounded-lg ${
                  theme === 'dark' ? 'pdf-dark-mode' : ''
                }`}
                style={{
                  visibility: isLoading ? 'hidden' : 'visible',
                }}
              />
              <div
                ref={textLayerRef}
                className={`textLayer ${theme === 'dark' ? 'dark' : ''}`}
              />
            </div>
          )}

          {!error && !isLoading && (
            <>
              <div 
                className="absolute left-0 top-0 w-1/4 h-full cursor-pointer z-10 hidden sm:block"
                onClick={prevPage}
                title="Previous page"
              />
              <div 
                className="absolute right-0 top-0 w-1/4 h-full cursor-pointer z-10 hidden sm:block"
                onClick={nextPage}
                title="Next page"
              />
            </>
          )}
        </div>
      </div>

      {!isLoading && !error && totalPages > 0 && (
        <div className={`absolute bottom-20 left-1/2 transform -translate-x-1/2 text-xs px-3 py-1 rounded-full transition-opacity duration-300 sm:hidden ${
          theme === 'dark' ? 'bg-slate-800/90 text-slate-300' : 'bg-white/90 text-gray-600'
        } backdrop-blur-sm border border-gray-200 dark:border-slate-600`}>
          ← Swipe to navigate →
        </div>
      )}
    </div>
  );
}
