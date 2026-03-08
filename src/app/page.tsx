'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StoryForm, { type GradeLevel } from '@/components/StoryForm';
import Settings from '@/components/Settings';
import StoryViewer from '@/components/StoryViewer';

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pages, setPages] = useState<any[] | null>(null);

  const handleGenerateStory = async (prompt: string, grade: GradeLevel) => {
    const apiKey = localStorage.getItem('llm_api_key');
    if (!apiKey) {
      alert("Please enter your API Key in the Settings first!");
      setIsSettingsOpen(true);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, apiKey, grade })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate story');
      }

      setPages(data.pages);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header onOpenSettings={() => setIsSettingsOpen(true)} />

      <main style={{ flex: 1, padding: '20px' }}>
        {!pages ? (
          <StoryForm onSubmit={handleGenerateStory} isLoading={isLoading} />
        ) : (
          <div className="animate-bounce-in">
            <StoryViewer pages={pages} onReset={() => setPages(null)} />
          </div>
        )}
      </main>

      <Footer />

      {isSettingsOpen && <Settings onClose={() => setIsSettingsOpen(false)} />}
    </div>
  );
}
