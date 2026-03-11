'use client';

import React, { useState } from 'react';

export type GradeLevel = 'K' | '1' | '2' | '3' | '4' | '5';

export interface SavedStory {
    id: string;
    title: string;
    grade: GradeLevel;
    pages: any[];
    savedAt: string;
}

const GRADE_OPTIONS: { value: GradeLevel; label: string }[] = [
    { value: 'K', label: '🧒 Kindergarten' },
    { value: '1', label: '📖 1st Grade' },
    { value: '2', label: '📖 2nd Grade' },
    { value: '3', label: '📚 3rd Grade' },
    { value: '4', label: '📚 4th Grade' },
    { value: '5', label: '📚 5th Grade' },
];

interface StoryFormProps {
    onSubmit: (prompt: string, grade: GradeLevel) => void;
    isLoading: boolean;
    savedStories: SavedStory[];
    onLoadStory: (story: SavedStory) => void;
    onDeleteStory: (id: string) => void;
}

export default function StoryForm({ onSubmit, isLoading, savedStories, onLoadStory, onDeleteStory }: StoryFormProps) {
    const [prompt, setPrompt] = useState('');
    const [grade, setGrade] = useState<GradeLevel>('K');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim()) {
            onSubmit(prompt, grade);
        }
    };

    return (
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '20px auto', textAlign: 'center' }}>
            <h2 style={{ color: 'var(--text-dark)', marginBottom: '20px', fontSize: '1.8rem' }}>
                What story do you want?
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <label style={{ fontWeight: 'bold', fontSize: '1.1rem', whiteSpace: 'nowrap' }}>
                        Reading Level:
                    </label>
                    <select
                        value={grade}
                        onChange={(e) => setGrade(e.target.value as GradeLevel)}
                        disabled={isLoading}
                        style={{
                            flex: 1,
                            padding: '12px 16px',
                            borderRadius: 'var(--radius-sm)',
                            border: 'var(--border-thick) solid var(--text-dark)',
                            fontSize: '1.1rem',
                            fontFamily: 'inherit',
                            fontWeight: 'bold',
                            backgroundColor: '#fff',
                            cursor: 'pointer',
                            outline: 'none',
                        }}
                    >
                        {GRADE_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>

                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="A magical unicorn who loves eating pizza on Mars..."
                    disabled={isLoading}
                    style={{
                        width: '100%',
                        height: '150px',
                        padding: '20px',
                        borderRadius: 'var(--radius-md)',
                        border: 'var(--border-thick) dashed var(--text-dark)',
                        fontSize: '1.2rem',
                        fontFamily: 'inherit',
                        resize: 'none',
                        outline: 'none',
                        boxShadow: 'inset 0 4px 0 rgba(0,0,0,0.05)',
                        backgroundColor: '#fff'
                    }}
                />
                <button
                    type="submit"
                    disabled={!prompt.trim() || isLoading}
                    className="animate-bounce-in"
                    style={{ alignSelf: 'center', minWidth: '200px' }}
                >
                    {isLoading ? '⏳ Magic in progress...' : 'Generate Story! ✨'}
                </button>
            </form>

            {savedStories.length > 0 && (
                <div style={{ marginTop: '25px', borderTop: '3px dashed var(--text-dark)', paddingTop: '20px' }}>
                    <h3 style={{ color: 'var(--text-dark)', marginBottom: '12px', fontSize: '1.2rem' }}>
                        📚 My Saved Stories
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                        {savedStories.map((story) => (
                            <div
                                key={story.id}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '10px 14px',
                                    backgroundColor: '#fff',
                                    borderRadius: 'var(--radius-sm)',
                                    border: 'var(--border-thick) solid var(--text-dark)',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    transition: 'transform 0.1s',
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
                                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                            >
                                <div
                                    style={{ flex: 1, cursor: 'pointer' }}
                                    onClick={() => onLoadStory(story)}
                                >
                                    <div style={{ fontWeight: 'bold', fontSize: '1rem', lineHeight: 1.3 }}>
                                        {story.title.length > 60 ? story.title.slice(0, 60) + '...' : story.title}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '2px' }}>
                                        Grade {story.grade} · {new Date(story.savedAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteStory(story.id);
                                    }}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '1.2rem',
                                        padding: '4px 8px',
                                        borderRadius: '6px',
                                        color: '#999',
                                        boxShadow: 'none',
                                    }}
                                    title="Delete story"
                                >
                                    🗑️
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
