'use client';
import React from 'react';

interface HeaderProps {
    onOpenSettings?: () => void;
}

export default function Header({ onOpenSettings }: HeaderProps) {
    return (
        <header className="glass-panel" style={{ margin: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px' }}>
            <h1 className="animate-wiggle" style={{ color: 'var(--primary)', fontSize: '2rem', cursor: 'default' }}>
                ✨ StoryMagic ✨
            </h1>
            <div style={{ display: 'flex', gap: '10px' }}>
                <button
                    className="secondary"
                    style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                    onClick={onOpenSettings}
                >
                    ⚙️ Settings
                </button>
            </div>
        </header>
    );
}
