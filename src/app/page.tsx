'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StoryForm, { type GradeLevel, type SavedStory } from '@/components/StoryForm';
import Settings from '@/components/Settings';
import StoryViewer from '@/components/StoryViewer';

function loadSavedStories(): SavedStory[] {
  try {
    const raw = localStorage.getItem('saved_stories');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pages, setPages] = useState<any[] | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [currentGrade, setCurrentGrade] = useState<GradeLevel>('K');
  const [savedStories, setSavedStories] = useState<SavedStory[]>([]);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setSavedStories(loadSavedStories());
  }, []);

  const handleSaveStory = useCallback(() => {
    if (!pages || !currentPrompt) return;
    const story: SavedStory = {
      id: Date.now().toString(),
      title: currentPrompt,
      grade: currentGrade,
      pages,
      savedAt: new Date().toISOString(),
    };
    const updated = [story, ...loadSavedStories()];
    localStorage.setItem('saved_stories', JSON.stringify(updated));
    setSavedStories(updated);
    setIsSaved(true);
  }, [pages, currentPrompt, currentGrade]);

  const handleDeleteStory = useCallback((id: string) => {
    const updated = loadSavedStories().filter(s => s.id !== id);
    localStorage.setItem('saved_stories', JSON.stringify(updated));
    setSavedStories(updated);
  }, []);

  const handleLoadStory = useCallback((story: SavedStory) => {
    setPages(story.pages);
    setCurrentPrompt(story.title);
    setCurrentGrade(story.grade);
    setIsSaved(true);
  }, []);

  const handleGenerateStory = async (prompt: string, grade: GradeLevel) => {
    const apiKey = localStorage.getItem('llm_api_key');
    if (!apiKey) {
      alert("Please enter your API Key in the Settings first!");
      setIsSettingsOpen(true);
      return;
    }

    setCurrentPrompt(prompt);
    setCurrentGrade(grade);
    setIsSaved(false);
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

      <main style={{ flex: 1, padding: '10px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 0 }}>
        {!pages ? (
          <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto' }}>
            <StoryForm
              onSubmit={handleGenerateStory}
              isLoading={isLoading}
              savedStories={savedStories}
              onLoadStory={handleLoadStory}
              onDeleteStory={handleDeleteStory}
            />
          </div>
        ) : (
          <div className="animate-bounce-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <StoryViewer pages={pages} onReset={() => { setPages(null); setIsSaved(false); }} onSave={handleSaveStory} isSaved={isSaved} />
          </div>
        )}
      </main>

      <Footer />

      {isLoading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(247, 255, 247, 0.9)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          textAlign: 'center'
        }}>
          <div className="animate-magic" style={{ fontSize: '120px', marginBottom: '20px', position: 'relative' }}>
            🪄
            <span className="sparkle" style={{ position: 'absolute', top: '-10px', right: '-10px', fontSize: '40px' }}>✨</span>
            <span className="sparkle" style={{ position: 'absolute', bottom: '10px', left: '-20px', fontSize: '30px', animationDelay: '0.2s' }}>✨</span>
            <span className="sparkle" style={{ position: 'absolute', top: '40px', left: '100px', fontSize: '35px', animationDelay: '0.5s' }}>✨</span>
          </div>
          <h2 style={{ color: 'var(--primary)', fontSize: '2.5rem', marginBottom: '10px' }}>
            Mixing Magic Ink...
          </h2>
          <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-dark)' }}>
            Your story is being written by forest fairies! 🧚‍♂️
          </p>
        </div>
      )}

      {isSettingsOpen && <Settings onClose={() => setIsSettingsOpen(false)} />}
    </div>
  );
}
