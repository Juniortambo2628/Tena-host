import React from 'react';
import './StatusBadge.css';

// Every dashboard status badge: a small title-case pill with a dot, coloured by
// tone from the theme (success, warning, danger, info, brand, neutral), which
// switches with light and dark mode.
const TONES = ['success', 'warning', 'danger', 'info', 'brand', 'neutral'];

// The tone for common statuses, when the page doesn't pass one.
const STATUS_TONES = {
    active: 'success',
    completed: 'success',
    fulfilled: 'success',
    online: 'success',
    paid: 'success',
    connected: 'success',
    pending: 'warning',
    draft: 'warning',
    paused: 'warning',
    partial: 'warning',
    inactive: 'danger',
    failed: 'danger',
    cancelled: 'danger',
    offline: 'danger',
    disconnected: 'danger',
    error: 'danger',
    archived: 'neutral',
    converted: 'info',
};

// Small words stay lower case after the first word ("1 of 2 Online").
const MINOR = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'via']);

/** "needs payment" → "Needs Payment"; keeps capitals already there ("WiFi Online"). */
export function titleCase(text) {
    return String(text ?? '')
        .replace(/_/g, ' ')
        .split(' ')
        .map((word, i) => (i > 0 && MINOR.has(word.toLowerCase()) ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1)))
        .join(' ');
}

/**
 * status: the text shown. tone: one of TONES; otherwise looked up in `colors`
 * (a page's own status → tone map), then the common statuses above.
 */
export default function StatusBadge({ status, tone, colors, className = '' }) {
    const key = String(status ?? '').toLowerCase();
    const picked = tone || colors?.[key] || STATUS_TONES[key];
    const finalTone = TONES.includes(picked) ? picked : 'neutral';

    return (
        <span className={`status-badge status-badge--${finalTone} ${className}`}>
            {titleCase(status)}
        </span>
    );
}
