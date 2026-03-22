// hooks/useFirestore.ts
// These are reusable data-fetching hooks for all Firestore collections.
// Each hook connects to Firebase, fetches the data, and returns it
// to whichever screen needs it. They also handle loading and error states.

import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  query,
  orderBy,
  where,
  getDocs,
  doc,
  getDoc,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import {
  db,
  COLLECTIONS,
  OrderOfService,
  Hymn,
  Sermon,
  Announcement,
  Stream,
} from '@/lib/firebase';

// ─── Generic state shapes ─────────────────────────────────────────────────────

interface FetchState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

interface FetchListState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// ─── Order of Service ────────────────────────────────────────────────────────
// Fetches the most recent active order of service for the current Sunday.

export function useCurrentOrderOfService(): FetchState<OrderOfService> {
  const [data, setData] = useState<OrderOfService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const q = query(
        collection(db, COLLECTIONS.ORDER_OF_SERVICE),
        where('isActive', '==', true),
        orderBy('date', 'desc'),
        limit(1)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        setData({ id: snap.docs[0].id, ...snap.docs[0].data() } as OrderOfService);
      } else {
        setData(null);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

// ─── Hymns ───────────────────────────────────────────────────────────────────
// Fetches all hymns. If a search query is provided, filters the results.

export function useHymns(searchQuery: string = ''): FetchListState<Hymn> {
  const [data, setData] = useState<Hymn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const q = query(
        collection(db, COLLECTIONS.HYMNS),
        orderBy('hymnBook'),
        orderBy('hymnNumber')
      );
      const snap = await getDocs(q);
      let results = snap.docs.map(d => ({ id: d.id, ...d.data() } as Hymn));
      if (searchQuery.trim()) {
        const lower = searchQuery.toLowerCase();
        results = results.filter(
          h =>
            h.title.toLowerCase().includes(lower) ||
            h.hymnBook.toLowerCase().includes(lower) ||
            h.hymnNumber.includes(searchQuery) ||
            (h.titleSwahili?.toLowerCase().includes(lower) ?? false)
        );
      }
      setData(results);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

// Fetches a single hymn by its ID.
export function useHymn(id: string): FetchState<Hymn> {
  const [data, setData] = useState<Hymn | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const snap = await getDoc(doc(db, COLLECTIONS.HYMNS, id));
      if (snap.exists()) setData({ id: snap.id, ...snap.data() } as Hymn);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

// ─── Sermons ─────────────────────────────────────────────────────────────────
// Fetches all sermons ordered by date, newest first.

export function useSermons(): FetchListState<Sermon> {
  const [data, setData] = useState<Sermon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const q = query(
        collection(db, COLLECTIONS.SERMONS),
        orderBy('date', 'desc')
      );
      const snap = await getDocs(q);
      setData(snap.docs.map(d => ({ id: d.id, ...d.data() } as Sermon)));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

// Fetches a single sermon by its ID.
export function useSermon(id: string): FetchState<Sermon> {
  const [data, setData] = useState<Sermon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const snap = await getDoc(doc(db, COLLECTIONS.SERMONS, id));
      if (snap.exists()) setData({ id: snap.id, ...snap.data() } as Sermon);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

// ─── Announcements ───────────────────────────────────────────────────────────
// Fetches all announcements ordered by date published, newest first.

export function useAnnouncements(): FetchListState<Announcement> {
  const [data, setData] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const q = query(
        collection(db, COLLECTIONS.ANNOUNCEMENTS),
        orderBy('publishedAt', 'desc')
      );
      const snap = await getDocs(q);
      setData(snap.docs.map(d => ({ id: d.id, ...d.data() } as Announcement)));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

// ─── Streams ─────────────────────────────────────────────────────────────────
// Uses a real-time listener so the LIVE badge updates instantly
// without the user needing to refresh the screen.

export function useStreams(searchQuery: string = ''): FetchListState<Stream> {
  const [data, setData] = useState<Stream[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, COLLECTIONS.STREAMS),
      orderBy('serviceDate', 'desc')
    );
    const unsub = onSnapshot(
      q,
      snap => {
        let results = snap.docs.map(d => ({ id: d.id, ...d.data() } as Stream));
        if (searchQuery.trim()) {
          const lower = searchQuery.toLowerCase();
          results = results.filter(
            s =>
              s.title.toLowerCase().includes(lower) ||
              s.preacher.toLowerCase().includes(lower) ||
              s.serviceType.toLowerCase().includes(lower)
          );
        }
        setData(results);
        setLoading(false);
      },
      e => {
        setError(e.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [searchQuery, tick]);

  return { data, loading, error, refetch: () => setTick(t => t + 1) };
}

// Fetches only the stream that is currently marked as live.
export function useLiveStream(): FetchState<Stream> {
  const [data, setData] = useState<Stream | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, COLLECTIONS.STREAMS),
      where('isLive', '==', true),
      limit(1)
    );
    const unsub = onSnapshot(q, snap => {
      setData(snap.empty ? null : ({ id: snap.docs[0].id, ...snap.docs[0].data() } as Stream));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return { data, loading, error, refetch: () => {} };
}