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
    onSave?: () => void;
    isSaved?: boolean;
}

export default function StoryViewer({ pages, onReset, onSave, isSaved }: StoryViewerProps) {
    const [currentPage, setCurrentPage] = useState(0);

    if (!pages || pages.length === 0) return null;

    const page = pages[currentPage];
    const isFirst = currentPage === 0;
    const isLast = currentPage === pages.length - 1;



    return (
        <div className="glass-panel" style={{ 
            maxWidth: '900px', 
            margin: '0 auto', 
            textAlign: 'center', 
            padding: '20px', 
            display: 'flex', 
            flexDirection: 'column',
            height: 'calc(100vh - 140px)', // Fixed height to prevent page scroll
            maxHeight: '800px',
            width: '100%',
            gap: '10px',
            justifyContent: 'space-between'
        }}>
            <div style={{ 
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative', 
                width: '100%', 
                backgroundColor: '#e0e0e0', 
                borderRadius: 'var(--radius-md)', 
                overflow: 'hidden', 
                border: 'var(--border-thick) solid var(--text-dark)',
                minHeight: 0 // Crucial for flex child to shrink
            }}>
                {/* We use standard img for simplicity here to avoid Next.js Image component domain config issues */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {page.imageUrl ? (
                    <img
                        src={page.imageUrl}
                        alt="Story Illustration"
                        style={{ 
                            maxWidth: '100%', 
                            maxHeight: '100%', 
                            objectFit: 'contain',
                            display: 'block'
                        }}
                    />
                ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}>
                        Image unavailable
                    </div>
                )}
                <div style={{ position: 'absolute', bottom: '10px', right: '15px', backgroundColor: 'rgba(255,255,255,0.8)', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold', border: '2px solid var(--text-dark)', fontSize: '0.9rem' }}>
                    {currentPage + 1} / {pages.length}
                </div>
            </div>

            <div style={{ flex: '0 0 auto', padding: '10px 0' }}>
                <p style={{ 
                    fontSize: 'clamp(1.1rem, 3vh, 1.5rem)', // Fluid typography based on height
                    margin: '0 auto 15px auto', 
                    lineHeight: 1.3, 
                    fontWeight: 600,
                    maxWidth: '100%',
                    overflowY: 'auto',
                    maxHeight: '100px' // Small scroll for very long text if needed
                }}>
                    {page.text}
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
                    <button
                        className="secondary"
                        onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                        disabled={isFirst}
                        style={{ opacity: isFirst ? 0.5 : 1, padding: '8px 20px', fontSize: '1rem' }}
                    >
                        ⬅️ Back
                    </button>

                    {!isLast ? (
                        <button
                            className="accent"
                            onClick={() => setCurrentPage(p => Math.min(pages.length - 1, p + 1))}
                            style={{ padding: '8px 20px', fontSize: '1rem' }}
                        >
                            Next ➡️
                        </button>
                    ) : (
                        <>
                            {onSave && (
                                <button
                                    className={isSaved ? "secondary" : "accent"}
                                    onClick={onSave}
                                    disabled={isSaved}
                                    style={{ padding: '8px 20px', fontSize: '1rem', opacity: isSaved ? 0.7 : 1 }}
                                >
                                    {isSaved ? 'Saved! ✅' : 'Save Story 💾'}
                                </button>
                            )}
                            <button
                                className="animate-bounce-in"
                                onClick={onReset}
                                style={{ padding: '8px 20px', fontSize: '1rem' }}
                            >
                                Read Another Story 🔄
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
