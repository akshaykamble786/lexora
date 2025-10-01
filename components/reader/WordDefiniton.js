
import React, { useState, useEffect, useCallback } from "react";
import { InvokeLLM } from "@/integrations/Core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, X, Loader2 } from "lucide-react";

export default function WordDefinition({ word, position, onClose }) {
  const [definition, setDefinition] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const getDefinition = useCallback(async () => {
    setIsLoading(true);
    try {
      const prompt = `Provide a clear, concise definition of the word "${word}". Include the part of speech and a simple explanation that would help someone understand the meaning in context.`;
      
      const result = await InvokeLLM({ prompt });
      setDefinition(result);
    } catch (error) {
      setDefinition("Unable to fetch definition at this time.");
    }
    setIsLoading(false);
  }, [word]); // Dependency on 'word' ensures the function is recreated only when 'word' changes

  useEffect(() => {
    getDefinition();
  }, [getDefinition]); // Dependency on 'getDefinition' ensures effect runs when 'getDefinition' (and thus 'word') changes

  return (
    <div
      className="fixed z-50"
      style={{
        left: Math.min(position.x, window.innerWidth - 320),
        top: Math.max(position.y - 10, 10),
      }}
    >
      <Card className="w-80 shadow-xl border-border bg-background">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-accent" />
              <span className="font-semibold text-foreground">"{word}"</span>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-6 w-6">
              <X className="w-3 h-3" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center gap-2 text-secondary">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Getting definition...</span>
            </div>
          ) : (
            <p className="text-sm text-foreground whitespace-pre-wrap">{definition}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
