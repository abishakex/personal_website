import React from 'react';
import type { PostCategory } from '../lib/types';

export const BrandMark: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="2"
      y="2"
      width="60"
      height="60"
      rx="14"
      fill="var(--bg-surface)"
      stroke="var(--border-strong)"
      strokeWidth="1.5"
    />
    <path
      d="M32 13C25 22.5 18.5 28.2 18.5 35C18.5 39.8 22.2 43.4 26.6 43.4C29 43.4 30.8 42.2 32 40.5C33.2 42.2 35 43.4 37.4 43.4C41.8 43.4 45.5 39.8 45.5 35C45.5 28.2 39 22.5 32 13Z"
      stroke="var(--ink-primary)"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M32 40.5V50.5M26.5 50.5H37.5"
      stroke="var(--accent-primary)"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx="32" cy="29.5" r="2.3" fill="var(--accent-primary)" />
  </svg>
);

export const CategoryIllustration: React.FC<{ category: PostCategory }> = ({ category }) => {
  switch (category) {
    case 'engineering':
      return (
        <svg viewBox="0 0 180 130" width="160" height="115" fill="none" aria-hidden="true">
          <rect x="16" y="18" width="148" height="94" rx="10" stroke="var(--border-strong)" strokeWidth="1.4" />
          <circle cx="48" cy="52" r="9" stroke="var(--accent-ink)" strokeWidth="1.6" />
          <circle cx="102" cy="40" r="7" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <circle cx="132" cy="74" r="10" stroke="var(--accent-primary)" strokeWidth="1.6" />
          <circle cx="64" cy="88" r="7" stroke="var(--ink-secondary)" strokeWidth="1.5" />
          <path
            d="M57 49L95 41M108 45L125 66M55 58L61 81M71 86L122 76"
            stroke="var(--ink-muted)"
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
          <circle cx="132" cy="74" r="3" fill="var(--accent-primary)" />
        </svg>
      );
    case 'leadership':
      return (
        <svg viewBox="0 0 180 130" width="160" height="115" fill="none" aria-hidden="true">
          <path d="M24 104H156" stroke="var(--border-strong)" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M44 104V58C44 35.9 64.6 22 90 22C115.4 22 136 35.9 136 58V104"
            stroke="var(--accent-secondary)"
            strokeWidth="1.8"
          />
          <path
            d="M62 104V64C62 49.5 74.5 40 90 40C105.5 40 118 49.5 118 64V104"
            stroke="var(--ink-primary)"
            strokeWidth="1.4"
          />
          <circle cx="90" cy="68" r="4" fill="var(--accent-primary)" />
          <path d="M90 40V60" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'reads':
      return (
        <svg viewBox="0 0 180 130" width="160" height="115" fill="none" aria-hidden="true">
          <path
            d="M28 32C50 28 72 32 90 42C108 32 130 28 152 32V98C130 94 108 98 90 106C72 98 50 94 28 98V32Z"
            stroke="var(--ink-primary)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M90 42V106" stroke="var(--border-strong)" strokeWidth="1.4" />
          <path d="M44 50H74M44 62H72M44 74H68" stroke="var(--ink-muted)" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M106 50H136M106 62H132" stroke="var(--ink-muted)" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M122 31V68L128 63L134 68V31"
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'movies':
      return (
        <svg viewBox="0 0 180 130" width="160" height="115" fill="none" aria-hidden="true">
          <rect x="22" y="28" width="136" height="74" rx="6" stroke="var(--ink-primary)" strokeWidth="1.6" />
          <path d="M22 42H158M22 88H158" stroke="var(--border-strong)" strokeWidth="1.2" />
          <circle cx="90" cy="65" r="14" stroke="var(--accent-gold)" strokeWidth="1.6" />
          <path d="M86 59L96 65L86 71V59Z" fill="var(--accent-gold)" />
          <path d="M36 35H44M56 35H64M116 35H124M136 35H144" stroke="var(--ink-muted)" strokeWidth="2" strokeLinecap="round" />
          <path d="M36 95H44M56 95H64M116 95H124M136 95H144" stroke="var(--ink-muted)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};
