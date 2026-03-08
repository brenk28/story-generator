'use client';

import React, { useState } from 'react';

export type GradeLevel = 'K' | '1' | '2' | '3' | '4' | '5';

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
}

export default function StoryForm({ onSubmit, isLoading }: StoryFormProps) {
    const [prompt, setPrompt] = useState('');
    const [grade, setGrade] = useState<GradeLevel>('K');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim()) {
            onSubmit(prompt, grade);
        }
    };

    return (
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '40px auto', textAlign: 'center' }}>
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
        </div>
    );
}
