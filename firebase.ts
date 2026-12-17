import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  ActivityDayRecord,
  QuizAttemptRecord,
  SavedCircuitRecord,
  StudentBookmark,
  StudentNote,
  StudentProgressState,
} from '../types/electolearn';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function logoutStudent(): Promise<void> {
  await signOut(auth);
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createInitialGuestProgress(): StudentProgressState {
  const nowIso = new Date().toISOString();
  return {
    displayName: 'Guest Student',
    email: null,
    photoURL: null,
    level: 'Beginner',
    dailyGoalMinutes: 25,
    totalLearningMinutes: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    joinedAt: nowIso,
    enrolledPathIds: ['path-foundations'],
    completedLessonIds: [],
    completedExperimentIds: [],
    startedProjectIds: [],
    completedProjectIds: [],
    unlockedBadgeIds: [],
    recentTopicIds: [],
    bookmarks: [],
    notes: [],
    quizAttempts: [],
    savedCircuits: [],
    activityDays: {},
  };
}

export async function loadOrCreateCloudProfile(user: User): Promise<StudentProgressState> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  let profileSnap;
  try {
    profileSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const displayName = (user.displayName || 'Engineering Student').slice(0, 80);
  const photoURL = (user.photoURL || '').slice(0, 512);

  if (!profileSnap.exists()) {
    const initial = createInitialGuestProgress();
    try {
      await setDoc(doc(db, 'users', uid), {
        uid,
        displayName,
        photoURL,
        level: initial.level,
        dailyGoalMinutes: initial.dailyGoalMinutes,
        totalLearningMinutes: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: '',
        enrolledPathIds: initial.enrolledPathIds,
        completedLessonIds: [],
        completedExperimentIds: [],
        startedProjectIds: [],
        completedProjectIds: [],
        unlockedBadgeIds: [],
        recentTopicIds: [],
        joinedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (user.email) {
        await setDoc(doc(db, 'users', uid, 'private', 'info'), {
          uid,
          email: user.email.slice(0, 254),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
    return {
      ...initial,
      displayName,
      email: user.email ?? null,
      photoURL: user.photoURL ?? null,
    };
  }

  const data = profileSnap.data();
  // Ensure private PII doc is synced
  if (user.email) {
    try {
      const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
      if (!privSnap.exists()) {
        await setDoc(doc(db, 'users', uid, 'private', 'info'), {
          uid,
          email: user.email.slice(0, 254),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, privatePath);
    }
  }

  // Load bounded subcollections
  const bookmarks: StudentBookmark[] = [];
  const notes: StudentNote[] = [];
  const quizAttempts: QuizAttemptRecord[] = [];
  const savedCircuits: SavedCircuitRecord[] = [];
  const activityDays: Record<string, ActivityDayRecord> = {};

  try {
    const bmSnap = await getDocs(
      query(collection(db, 'users', uid, 'bookmarks'), where('uid', '==', uid), limit(100)),
    );
    bmSnap.forEach((d) => {
      const v = d.data();
      bookmarks.push({
        id: d.id,
        itemId: String(v.itemId),
        itemType: v.itemType,
        title: String(v.title),
        category: String(v.category),
        createdAt: v.createdAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
      });
    });

    const notesSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'notes'),
        where('uid', '==', uid),
        orderBy('updatedAt', 'desc'),
        limit(100),
      ),
    );
    notesSnap.forEach((d) => {
      const v = d.data();
      notes.push({
        id: d.id,
        topicId: String(v.topicId),
        topicTitle: String(v.topicTitle),
        content: String(v.content),
        createdAt: v.createdAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
        updatedAt: v.updatedAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
      });
    });

    const quizSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'quizAttempts'),
        where('uid', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(50),
      ),
    );
    quizSnap.forEach((d) => {
      const v = d.data();
      quizAttempts.push({
        id: d.id,
        mode: String(v.mode),
        topicId: String(v.topicId),
        topicTitle: String(v.topicTitle),
        score: Number(v.score),
        totalQuestions: Number(v.totalQuestions),
        accuracy: Number(v.accuracy),
        durationSeconds: Number(v.durationSeconds),
        weakTopics: Array.isArray(v.weakTopics) ? v.weakTopics : [],
        createdAt: v.createdAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
      });
    });

    const circSnap = await getDocs(
      query(collection(db, 'users', uid, 'savedCircuits'), where('uid', '==', uid), limit(30)),
    );
    circSnap.forEach((d) => {
      const v = d.data();
      savedCircuits.push({
        id: d.id,
        name: String(v.name),
        description: String(v.description ?? ''),
        supplyVoltage: Number(v.supplyVoltage ?? 5),
        components: Array.isArray(v.components) ? v.components : [],
        wires: Array.isArray(v.wires) ? v.wires : [],
        updatedAt: v.updatedAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
      });
    });

    const actSnap = await getDocs(
      query(collection(db, 'users', uid, 'activityDays'), where('uid', '==', uid), limit(180)),
    );
    actSnap.forEach((d) => {
      const v = d.data();
      activityDays[String(v.dateKey)] = {
        dateKey: String(v.dateKey),
        minutes: Number(v.minutes ?? 0),
        actionsCount: Number(v.actionsCount ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}`);
  }

  return {
    displayName: String(data.displayName ?? displayName),
    email: user.email ?? null,
    photoURL: data.photoURL ? String(data.photoURL) : user.photoURL ?? null,
    level: data.level ?? 'Beginner',
    dailyGoalMinutes: Number(data.dailyGoalMinutes ?? 25),
    totalLearningMinutes: Number(data.totalLearningMinutes ?? 0),
    currentStreak: Number(data.currentStreak ?? 0),
    longestStreak: Number(data.longestStreak ?? 0),
    lastActiveDate: data.lastActiveDate ? String(data.lastActiveDate) : null,
    joinedAt: data.joinedAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
    enrolledPathIds: Array.isArray(data.enrolledPathIds) ? data.enrolledPathIds : [],
    completedLessonIds: Array.isArray(data.completedLessonIds) ? data.completedLessonIds : [],
    completedExperimentIds: Array.isArray(data.completedExperimentIds) ? data.completedExperimentIds : [],
    startedProjectIds: Array.isArray(data.startedProjectIds) ? data.startedProjectIds : [],
    completedProjectIds: Array.isArray(data.completedProjectIds) ? data.completedProjectIds : [],
    unlockedBadgeIds: Array.isArray(data.unlockedBadgeIds) ? data.unlockedBadgeIds : [],
    recentTopicIds: Array.isArray(data.recentTopicIds) ? data.recentTopicIds : [],
    bookmarks,
    notes,
    quizAttempts,
    savedCircuits,
    activityDays,
  };
}

export async function syncProfileFields(
  uid: string,
  fields: Partial<{
    displayName: string;
    level: string;
    dailyGoalMinutes: number;
    totalLearningMinutes: number;
    currentStreak: number;
    longestStreak: number;
    lastActiveDate: string;
    enrolledPathIds: string[];
    completedLessonIds: string[];
    completedExperimentIds: string[];
    startedProjectIds: string[];
    completedProjectIds: string[];
    unlockedBadgeIds: string[];
    recentTopicIds: string[];
  }>,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...fields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertCloudActivityDay(
  uid: string,
  dateKey: string,
  minutes: number,
  actionsCount: number,
): Promise<void> {
  const safeKey = VALID_ID_RE.test(dateKey) ? dateKey : todayKey();
  const path = `users/${uid}/activityDays/${safeKey}`;
  try {
    const ref = doc(db, 'users', uid, 'activityDays', safeKey);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        minutes: Math.min(1440, minutes),
        actionsCount: Math.min(5000, actionsCount),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        dateKey: safeKey,
        minutes: Math.min(1440, minutes),
        actionsCount: Math.min(5000, actionsCount),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addCloudBookmark(uid: string, bookmark: StudentBookmark): Promise<void> {
  const safeId = sanitizeId(bookmark.id);
  const path = `users/${uid}/bookmarks/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'bookmarks', safeId), {
      uid,
      itemId: sanitizeId(bookmark.itemId),
      itemType: bookmark.itemType,
      title: bookmark.title.slice(0, 140),
      category: bookmark.category.slice(0, 80),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudBookmark(uid: string, bookmarkId: string): Promise<void> {
  const safeId = sanitizeId(bookmarkId);
  const path = `users/${uid}/bookmarks/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookmarks', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCloudNote(uid: string, note: StudentNote, isNew: boolean): Promise<void> {
  const safeId = sanitizeId(note.id);
  const path = `users/${uid}/notes/${safeId}`;
  try {
    const ref = doc(db, 'users', uid, 'notes', safeId);
    if (isNew) {
      await setDoc(ref, {
        uid,
        topicId: sanitizeId(note.topicId),
        topicTitle: note.topicTitle.slice(0, 140),
        content: note.content.slice(0, 2000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        topicTitle: note.topicTitle.slice(0, 140),
        content: note.content.slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudNote(uid: string, noteId: string): Promise<void> {
  const safeId = sanitizeId(noteId);
  const path = `users/${uid}/notes/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addCloudQuizAttempt(uid: string, attempt: QuizAttemptRecord): Promise<void> {
  const safeId = sanitizeId(attempt.id);
  const path = `users/${uid}/quizAttempts/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'quizAttempts', safeId), {
      uid,
      mode: attempt.mode.slice(0, 60),
      topicId: attempt.topicId.slice(0, 128),
      topicTitle: attempt.topicTitle.slice(0, 140),
      score: Math.max(0, attempt.score),
      totalQuestions: Math.max(1, attempt.totalQuestions),
      accuracy: Math.min(100, Math.max(0, attempt.accuracy)),
      durationSeconds: Math.max(0, attempt.durationSeconds),
      weakTopics: attempt.weakTopics.slice(0, 50).map((t) => t.slice(0, 128)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveCloudCircuit(uid: string, circuit: SavedCircuitRecord): Promise<void> {
  const safeId = sanitizeId(circuit.id);
  const path = `users/${uid}/savedCircuits/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedCircuits', safeId), {
      uid,
      name: circuit.name.slice(0, 100),
      description: circuit.description.slice(0, 400),
      supplyVoltage: Math.min(48, Math.max(0, circuit.supplyVoltage)),
      components: circuit.components.slice(0, 60),
      wires: circuit.wires.slice(0, 120),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudCircuit(uid: string, circuitId: string): Promise<void> {
  const safeId = sanitizeId(circuitId);
  const path = `users/${uid}/savedCircuits/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedCircuits', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
