'use client';

import React, { useState } from 'react';

interface PageData {
    text: string;
    imagePrompt: string;
    imageUrl?: string;
}

interface StoryViewerProps {
    pages: PageData[];
    onReset: () => void;
}

export default function StoryViewer({ pages, onReset }: StoryViewerProps) {
    const [currentPage, setCurrentPage] = useState(0);

    if (!pages || pages.length === 0) return null;

    const page = pages[currentPage];
    const isFirst = currentPage === 0;
    const isLast = currentPage === pages.length - 1;



    return (
        <div className="glass-panel" style={{ maxWidth: '800px', margin: '20px auto', textAlign: 'center', padding: '40px' }}>
            <div style={{ position: 'relative', width: '100%', aspectRatio: '4/3', backgroundColor: '#e0e0e0', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '20px', border: 'var(--border-thick) solid var(--text-dark)' }}>
                {/* We use standard img for simplicity here to avoid Next.js Image component domain config issues */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {page.imageUrl ? (
                    <img
                        src={page.imageUrl}
                        alt="Story Illustration"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}>
                        Image unavailable
                    </div>
                )}
                <div style={{ position: 'absolute', bottom: '10px', right: '15px', backgroundColor: 'rgba(255,255,255,0.8)', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold' }}>
                    {currentPage + 1} / {pages.length}
                </div>
            </div>

            <p style={{ fontSize: '1.5rem', minHeight: '80px', margin: '20px 0', lineHeight: 1.4 }}>
                {page.text}
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '30px' }}>
                <button
                    className="secondary"
                    onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                    disabled={isFirst}
                    style={{ opacity: isFirst ? 0.5 : 1 }}
                >
                    ⬅️ Back
                </button>

                {!isLast ? (
                    <button
                        className="accent"
                        onClick={() => setCurrentPage(p => Math.min(pages.length - 1, p + 1))}
                    >
                        Next ➡️
                    </button>
                ) : (
                    <button
                        className="animate-bounce-in"
                        onClick={onReset}
                    >
                        Read Another Story 🔄
                    </button>
                )}
            </div>
        </div>
    );
}
