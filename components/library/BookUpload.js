import React, { useState, useCallback } from "react";
import { Book } from "@/entities/Book";
import { UploadFile, ExtractDataFromUploadedFile } from "@/integrations/Core";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, FileText, X, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function BookUpload({ onClose, onBookUploaded }) {
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [bookData, setBookData] = useState({
    title: "",
    author: "",
    file_url: "",
    total_pages: 0
  });
  const [error, setError] = useState("");

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    const pdfFile = files.find(file => file.type === "application/pdf");
    
    if (pdfFile) {
      await processFile(pdfFile);
    } else {
      setError("Please upload a PDF file");
    }
  }, []);

  const handleFileInput = async (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      await processFile(file);
    } else {
      setError("Please select a PDF file");
    }
  };

  const processFile = async (file) => {
    setIsUploading(true);
    setError("");
    
    try {
      const { file_url } = await UploadFile({ file });
      
      const extractedData = await ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            author: { type: "string" },
            total_pages: { type: "number" }
          }
        }
      });

      setBookData({
        title: extractedData.output?.title || file.name.replace('.pdf', ''),
        author: extractedData.output?.author || "Unknown Author",
        file_url,
        total_pages: extractedData.output?.total_pages || 0
      });
    } catch (error) {
      setError("Error processing PDF. Please try again.");
      console.error("Error processing file:", error);
    }
    
    setIsUploading(false);
  };

  const handleSave = async () => {
    if (!bookData.title || !bookData.file_url) {
      setError("Please provide a title and upload a file");
      return;
    }

    setIsUploading(true);
    try {
      await Book.create({
        ...bookData,
        completion_percentage: 0,
        current_page: 1,
        bookmarks: [],
        table_of_contents: [],
        reading_settings: {
          theme: "light",
          font_size: 16,
          line_height: 1.6
        }
      });
      onBookUploaded();
    } catch (error) {
      setError("Error saving book. Please try again.");
      console.error("Error saving book:", error);
    }
    setIsUploading(false);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Upload className="w-6 h-6 text-accent" />
            Add New Book
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
              dragActive ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"
            }`}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileInput}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <FileText className="w-16 h-16 text-accent mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Upload PDF Book</h3>
              <p className="text-secondary mb-4">Drag and drop or click to select</p>
              <Button variant="outline" className="pointer-events-none">
                Select File
              </Button>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Book Title</Label>
              <Input
                id="title"
                value={bookData.title}
                onChange={(e) => setBookData({...bookData, title: e.target.value})}
                placeholder="Enter book title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="author">Author</Label>
              <Input
                id="author"
                value={bookData.author}
                onChange={(e) => setBookData({...bookData, author: e.target.value})}
                placeholder="Enter author name"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={onClose} disabled={isUploading}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={!bookData.file_url || isUploading}
              className="bg-accent hover:bg-accent/90 text-white"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                "Add Book"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}