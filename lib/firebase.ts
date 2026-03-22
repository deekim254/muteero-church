// lib/firebase.ts
// Firebase setup for Muteero Church app
// IMPORTANT: Replace the firebaseConfig values below with your actual
// Firebase project credentials after we set up Firebase in Phase 3.
// Get them from: https://console.firebase.google.com
// → Your Project → Project Settings → Your Apps → SDK setup and configuration

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

// ─── REPLACE THESE WITH YOUR FIREBASE PROJECT VALUES LATER ───────────────────
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};
// ─────────────────────────────────────────────────────────────────────────────

// Prevent re-initialization on hot reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
export default app;

// ─── FIRESTORE COLLECTION NAMES ──────────────────────────────────────────────
// These are the names of the folders/tables in your Firebase database.
// We use constants so we never mistype a collection name anywhere in the app.
export const COLLECTIONS = {
  ORDER_OF_SERVICE: 'orderOfService',
  SERMONS: 'sermons',
  HYMNS: 'hymns',
  ANNOUNCEMENTS: 'announcements',
  STREAMS: 'streams',
  PUSH_TOKENS: 'pushTokens',
} as const;

// ─── TYPESCRIPT DATA TYPES ───────────────────────────────────────────────────
// These describe the shape/structure of each document in Firebase.

export interface OrderOfService {
  id: string;
  date: string;
  serviceType: string;
  theme?: string;
  leaderOfService: string;
  callToWorshipVerse: string;
  callToWorshipText?: string;
  openingHymn: HymnRef;
  confessionOfFaith?: string;
  bibleReadings: BibleReading[];
  offertoryHymn?: HymnRef;
  preacher: string;
  sermonTopic: string;
  sermonScripture: string;
  recessionalHymn: HymnRef;
  notices?: string;
  closingPrayer?: string;
  publishedAt: string;
  isActive: boolean;
}

export interface HymnRef {
  hymnBook: string;
  hymnNumber: string;
  hymnTitle: string;
}

export interface BibleReading {
  reader: string;
  reference: string;
  testament: 'OT' | 'NT' | 'Gospel' | 'Epistle';
}

export interface Hymn {
  id: string;
  hymnBook: string;
  hymnNumber: string;
  title: string;
  titleSwahili?: string;
  lyrics: string;
  language: 'English' | 'Swahili' | 'Kikuyu' | 'Mixed';
  tags?: string[];
  createdAt: string;
}

export interface Sermon {
  id: string;
  seriesTitle: string;
  title: string;
  preacher: string;
  date: string;
  scripture: string;
  scriptureText?: string;
  imageUrl?: string;
  connectionToTheme?: string;
  introduction?: string;
  body?: string;
  conclusion?: string;
  applicationPoints?: string[];
  videoUrl?: string;
  publishedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  date: string;
  location?: string;
  category: 'Event' | 'Notice' | 'Reminder' | 'Edict' | 'General';
  audience: 'All Members' | 'Youth' | 'Women' | 'Men' | 'Elders';
  isCompleted: boolean;
  isReminder: boolean;
  publishedAt: string;
}

export interface Stream {
  id: string;
  title: string;
  preacher: string;
  serviceDate: string;
  serviceType: string;
  youtubeVideoId: string;
  thumbnailUrl?: string;
  isLive: boolean;
  publishedAt: string;
}