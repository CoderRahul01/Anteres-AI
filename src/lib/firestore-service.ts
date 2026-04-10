import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp,
  orderBy
} from 'firebase/firestore';
import { db, auth } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: any[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const saveLead = async (leadData: any) => {
  const path = 'leads';
  try {
    return await addDoc(collection(db, path), {
      ...leadData,
      ownerUid: auth.currentUser?.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getLeads = (userId: string, callback: (leads: any[]) => void) => {
  const path = 'leads';
  const q = query(
    collection(db, path), 
    where('ownerUid', '==', userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const leads = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(leads);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const updateLead = async (leadId: string, leadData: any) => {
  const path = `leads/${leadId}`;
  try {
    const leadRef = doc(db, 'leads', leadId);
    return await updateDoc(leadRef, {
      ...leadData,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const deleteLead = async (leadId: string) => {
  const path = `leads/${leadId}`;
  try {
    return await deleteDoc(doc(db, 'leads', leadId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

// Thought Fragments
export const saveThoughtFragment = async (content: string) => {
  const path = 'thought_fragments';
  const today = new Date().toISOString().split('T')[0];
  try {
    return await addDoc(collection(db, path), {
      ownerUid: auth.currentUser?.uid,
      content,
      date: today,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getTodayFragments = (userId: string, callback: (fragments: any[]) => void) => {
  const path = 'thought_fragments';
  const today = new Date().toISOString().split('T')[0];
  const q = query(
    collection(db, path),
    where('ownerUid', '==', userId),
    where('date', '==', today),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const fragments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(fragments);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const deleteThoughtFragment = async (fragmentId: string) => {
  const path = `thought_fragments/${fragmentId}`;
  try {
    return await deleteDoc(doc(db, 'thought_fragments', fragmentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

// Content Posts
export const saveContentPost = async (postData: any) => {
  const path = 'content_posts';
  try {
    return await addDoc(collection(db, path), {
      ...postData,
      ownerUid: auth.currentUser?.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateContentPost = async (postId: string, postData: any) => {
  const path = `content_posts/${postId}`;
  try {
    const postRef = doc(db, 'content_posts', postId);
    return await updateDoc(postRef, {
      ...postData,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const getContentPosts = (userId: string, callback: (posts: any[]) => void) => {
  const path = 'content_posts';
  const q = query(
    collection(db, path),
    where('ownerUid', '==', userId),
    orderBy('scheduledDate', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(posts);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const deleteContentPost = async (postId: string) => {
  const path = `content_posts/${postId}`;
  try {
    return await deleteDoc(doc(db, 'content_posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};
