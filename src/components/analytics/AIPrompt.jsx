import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Sparkles } from 'lucide-react';

export default function AIPrompt({ onPrompt, isLoading }) {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim()) {
      onPrompt(prompt);
    }
  };

  const samplePrompts = [
    "Show me my income vs expenses per month for the last year.",
    "Which property owner generates the most income?",
    "What are my top 5 expense categories?",
    "What is my net profit for this year so far?",
  ];

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="flex gap-4">
          <div className="relative flex-grow">
            <BrainCircuit className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              placeholder="Ask AI to analyze your data... e.g., 'What was my profit last month?'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="pl-10"
              disabled={isLoading}
            />
          </div>
          <Button type="submit" disabled={isLoading || !prompt.trim()}>
            <Sparkles className="w-4 h-4 mr-2" />
            {isLoading ? 'Analyzing...' : 'Generate'}
          </Button>
        </form>
        <div className="flex flex-wrap gap-2 mt-3">
            <span className="text-xs text-slate-500 font-medium">Try:</span>
            {samplePrompts.map((p, i) => (
                <button
                    key={i}
                    onClick={() => setPrompt(p)}
                    className="text-xs text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-md transition-colors"
                >
                    {p}
                </button>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}