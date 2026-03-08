'use client';

import React, { useState, useEffect } from 'react';

interface SettingsProps {
    onClose: () => void;
}

export default function Settings({ onClose }: SettingsProps) {
    const [apiKey, setApiKey] = useState('');

    useEffect(() => {
        const storedKey = localStorage.getItem('llm_api_key');
        if (storedKey) setApiKey(storedKey);
    }, []);

    const handleSave = () => {
        localStorage.setItem('llm_api_key', apiKey.trim());
        onClose();
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }}>
            <div className="glass-panel animate-bounce-in" style={{ maxWidth: '400px', width: '90%', position: 'relative' }}>
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute', top: '-15px', right: '-15px',
                        borderRadius: '50%', width: '40px', height: '40px',
                        padding: 0, border: 'var(--border-thick) solid var(--text-dark)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        backgroundColor: 'var(--text-dark)', color: 'white'
                    }}
                >
                    ✕
                </button>
                <h2 style={{ marginBottom: '20px' }}>⚙️ Settings</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <label style={{ fontWeight: 'bold' }}>Gemini / OpenAI API Key:</label>
                    <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="sk-..."
                        style={{
                            padding: '12px',
                            borderRadius: 'var(--radius-sm)',
                            border: '2px solid var(--text-dark)',
                            fontSize: '1rem',
                            fontFamily: 'inherit'
                        }}
                    />
                    <p style={{ fontSize: '0.85rem', color: '#555' }}>
                        Stored locally in your browser. Not sent to our servers (only passed directly to the AI!).
                    </p>
                    <button className="accent" onClick={handleSave} style={{ marginTop: '10px' }}>
                        Save & Close
                    </button>
                </div>
            </div>
        </div>
    );
}
