import type { PostCategory } from '../lib/types';

export const SITE_CONFIG = {
  name: 'Abishek Saravanakumar',
  shortName: 'Abishek S.',
  subtitle: 'Notes on software, leadership, books & film',
  eyebrow: 'San Francisco Bay Area · Engineering & Culture',
  headlineLead: 'Field notes on building software,',
  headlineEmphasis: 'leading teams, and paying attention.',
  bio:
    'I am Abishek—a software engineer in the Bay Area writing at the intersection of systems craft, engineering leadership, literature, and cinema. This notebook is where I sharpen ideas in public.',
  githubOwner: 'abishakex',
  githubRepo: 'personal_website',
  githubBranch: 'main',
  links: {
    resume: './Abishek_Saravanakumar.pdf',
    github: 'https://github.com/abishakex',
    linkedin: 'https://linkedin.com/in/abishek10',
    email: 'mailto:abishek@gatech.edu',
  },
} as const;

export const CATEGORY_META: Record<
  PostCategory,
  {
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  engineering: {
    label: 'Engineering',
    shortLabel: 'Eng',
    description: 'Systems architecture, AI tooling, developer velocity, and hard-won debugging lessons.',
  },
  leadership: {
    label: 'Leadership',
    shortLabel: 'Leadership',
    description: 'Technical judgment, writing culture, clarity under ambiguity, and high-trust teams.',
  },
  reads: {
    label: 'Reads',
    shortLabel: 'Reads',
    description: 'Essays and margin notes on fiction, history, biography, and technical classics.',
  },
  movies: {
    label: 'Movies',
    shortLabel: 'Movies',
    description: 'Cinema notes on pacing, framing, character tension, and directors worth studying.',
  },
};

export const CATEGORIES_ORDER: PostCategory[] = [
  'engineering',
  'leadership',
  'reads',
  'movies',
];
