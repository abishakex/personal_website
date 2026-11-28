import React from 'react';
import type { PostCategory } from '../lib/types';

export const BrandMark: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
  >
    <circle
      cx="60"
      cy="60"
      r="56"
      fill="var(--bg-surface)"
      stroke="var(--border-strong)"
      strokeWidth="2.6"
    />
    <circle
      cx="60"
      cy="60"
      r="51"
      fill="none"
      stroke="var(--ink-muted)"
      strokeWidth="1"
      strokeDasharray="2.5 4.5"
      opacity="0.55"
    />
    {/* Upright serious spade with larger head */}
    <path
      d="M60 12C60 12 24 41 24 64C24 77.5 34.5 85.5 46.5 85.5C52.5 85.5 57.2 82.5 60 77.5C62.8 82.5 67.5 85.5 73.5 85.5C85.5 85.5 96 77.5 96 64C96 41 60 12 60 12Z"
      fill="var(--ink-primary)"
    />
    {/* Architectural filigree inlay */}
    <path
      d="M60 22C60 22 33 45.5 33 63.5C33 72.5 40 78 48 78C53 78 57 75 60 71C63 75 67 78 72 78C80 78 87 72.5 87 63.5C87 45.5 60 22 60 22Z"
      stroke="var(--bg-surface)"
      strokeWidth="1.6"
      opacity="0.9"
    />
    <path
      d="M60 32L72 57L60 70L48 57Z"
      stroke="var(--bg-surface)"
      strokeWidth="1.5"
    />
    <line
      x1="60"
      y1="22"
      x2="60"
      y2="76"
      stroke="var(--bg-surface)"
      strokeWidth="1.2"
      opacity="0.75"
    />
    <line
      x1="39"
      y1="57"
      x2="81"
      y2="57"
      stroke="var(--bg-surface)"
      strokeWidth="1.2"
      opacity="0.75"
    />
    <circle cx="60" cy="57" r="3.6" fill="var(--accent-primary)" />
    {/* Shorter pedestal stem */}
    <path d="M56 77L52.5 93H67.5L64 77Z" fill="var(--ink-primary)" />
    <line
      x1="46"
      y1="95.5"
      x2="74"
      y2="95.5"
      stroke="var(--ink-primary)"
      strokeWidth="3.8"
      strokeLinecap="round"
    />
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
