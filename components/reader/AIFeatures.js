
import React, { useState, useEffect } from "react";
import { Book } from "@/entities/Book";
import { InvokeLLM, GenerateImage } from "@/integrations/Core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Image, MessageSquare, Loader2, Sparkles } from "lucide-react";

export default function AIFeatures({ book, currentPage, currentPageText, onClose, onSave }) {
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isGeneratingExplanation, setIsGeneratingExplanation] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [pageExplanation, setPageExplanation] = useState(null);

  useEffect(() => {
    const aiContent = book.ai_content || { explanations: {}, visualizations: {} };
    setPageExplanation(aiContent.explanations?.[currentPage] || null);
    setGeneratedImage(aiContent.visualizations?.[currentPage] || null);
  }, [book.ai_content, currentPage]);

  const saveAIContent = async (type, content) => {
    try {
      const currentAIContent = book.ai_content || { explanations: {}, visualizations: {} };
      const updatedAIContent = {
        ...currentAIContent,
        [type]: {
          ...(currentAIContent[type] || {}),
          [currentPage]: content
        }
      };
      
      await Book.update(book.id, { ai_content: updatedAIContent });
      if (onSave) {
        onSave(updatedAIContent);
      }
    } catch (error) {
      console.error('Error saving AI content:', error);
    }
  };

  const generateVisualization = async () => {
    if (!currentPageText) return;
    
    setIsGeneratingImage(true);
    try {
      const prompt = `Create a comic-style panel illustration based on this content from page ${currentPage} of "${book.title}":

${currentPageText.substring(0, 1000)}

Show the key scenes, characters, or concepts from this text in a single artistic panel with vibrant colors and clear visual storytelling.`;
      
      const result = await GenerateImage({ prompt });
      setGeneratedImage(result.url);
      await saveAIContent('visualizations', result.url);
    } catch (error) {
      console.error('Error generating image:', error);
    }
    setIsGeneratingImage(false);
  };

  const generateExplanation = async () => {
    if (!currentPageText) return;
    
    setIsGeneratingExplanation(true);
    try {
      const prompt = `Please explain the content from page ${currentPage} of "${book.title}" in simple terms. Here is the text from this page:

"${currentPageText}"

Provide a clear summary of what happens on this page and explain any complex concepts, themes, or important points in an easy-to-understand way.`;
      
      const result = await InvokeLLM({ prompt });
      setPageExplanation(result);
      await saveAIContent('explanations', result);
    } catch (error) {
      console.error('Error generating explanation:', error);
      setPageExplanation("Unable to generate explanation. Please make sure the page has loaded completely.");
    }
    setIsGeneratingExplanation(false);
  };

  return (
    <>
      <div className="hidden sm:block w-96 h-full bg-background border-l border-border shadow-xl z-30">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            AI Features
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)]">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Image className="w-4 h-4 text-accent" />
                Visualize This Page
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-secondary">
                Generate a comic-style illustration of the content on this page
              </p>
              <Button 
                onClick={generateVisualization}
                disabled={isGeneratingImage || !currentPageText}
                className="w-full bg-accent hover:bg-accent/90 text-white"
              >
                {isGeneratingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : generatedImage ? (
                  <>
                    <Image className="w-4 h-4 mr-2" />
                    Regenerate Visualization
                  </>
                ) : (
                  <>
                    <Image className="w-4 h-4 mr-2" />
                    Visualize Page {currentPage}
                  </>
                )}
              </Button>
              {!currentPageText && !isGeneratingImage && (
                <p className="text-xs text-secondary italic">
                  Please wait for the page to fully load
                </p>
              )}
              {generatedImage && (
                <div className="mt-4">
                  <img 
                    src={generatedImage} 
                    alt={`Visualization of page ${currentPage}`}
                    className="w-full rounded-lg shadow-md"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-accent" />
                Explain This Page
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-secondary">
                Get a simplified explanation of the content and themes
              </p>
              <Button 
                onClick={generateExplanation}
                disabled={isGeneratingExplanation || !currentPageText}
                className="w-full bg-accent hover:bg-accent/90 text-white"
              >
                {isGeneratingExplanation ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Explaining...
                  </>
                ) : pageExplanation ? (
                  <>
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Regenerate Explanation
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Explain Page {currentPage}
                  </>
                )}
              </Button>
              {!currentPageText && !isGeneratingExplanation && (
                <p className="text-xs text-secondary italic">
                  Please wait for the page to fully load
                </p>
              )}
              {pageExplanation && (
                <div className="mt-4 p-3 bg-muted rounded-lg max-h-60 overflow-y-auto">
                  <p className="text-sm text-foreground whitespace-pre-wrap">
                    {pageExplanation}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mobile view - Fix for scrolling */}
      <div className="sm:hidden fixed inset-0 z-50 bg-background flex flex-col">
        <div className="p-4 border-b border-border flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            AI Features
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex-1 p-4 space-y-6 overflow-y-auto pb-safe">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Image className="w-5 h-5 text-accent" />
                Visualize This Page
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-secondary">
                Generate a comic-style illustration of the content on page {currentPage}
              </p>
              <Button 
                onClick={generateVisualization}
                disabled={isGeneratingImage || !currentPageText}
                className="w-full bg-accent hover:bg-accent/90 text-white h-12"
              >
                {isGeneratingImage ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : generatedImage ? (
                  <>
                    <Image className="w-5 h-5 mr-2" />
                    Regenerate
                  </>
                ) : (
                  <>
                    <Image className="w-5 h-5 mr-2" />
                    Visualize
                  </>
                )}
              </Button>
              {!currentPageText && !isGeneratingImage && (
                <p className="text-sm text-secondary italic text-center">
                  Page text not available yet.
                </p>
              )}
              {generatedImage && (
                <div className="mt-4">
                  <img 
                    src={generatedImage} 
                    alt={`Visualization of page ${currentPage}`}
                    className="w-full rounded-lg shadow-md"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-accent" />
                Explain This Page
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-secondary">
                Get a simplified explanation of the content on page {currentPage}
              </p>
              <Button 
                onClick={generateExplanation}
                disabled={isGeneratingExplanation || !currentPageText}
                className="w-full bg-accent hover:bg-accent/90 text-white h-12"
              >
                {isGeneratingExplanation ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Explaining...
                  </>
                ) : pageExplanation ? (
                  <>
                    <MessageSquare className="w-5 h-5 mr-2" />
                    Regenerate
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-5 h-5 mr-2" />
                    Explain
                  </>
                )}
              </Button>
              {!currentPageText && !isGeneratingExplanation && (
                <p className="text-sm text-secondary italic text-center">
                  Page text not available yet.
                </p>
              )}
              {pageExplanation && (
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                    {pageExplanation}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
