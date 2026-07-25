'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth } from './firebase';

export type StaffRole = 'CLINIC_ADMIN' | 'PHYSICIAN' | 'AUDITOR' | 'PATIENT';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: StaffRole;
  tenantId: string;
  tenantName: string;
  title: string;
  badgeColor: string;
  permissions: string[];
}

export const STAFF_ROLE_CATEGORIES: { role: StaffRole; title: string; description: string; badgeColor: string; permissions: string[] }[] = [
  {
    role: 'CLINIC_ADMIN',
    title: 'Clinic Administrator',
    description: 'Full KMS encryption key management, staff administration, and multi-tenant access control.',
    badgeColor: 'bg-purple-100 text-purple-900 border-purple-300',
    permissions: ['manage_users', 'manage_kms_keys', 'upload_records', 'trigger_voice_ai', 'view_audit_logs'],
  },
  {
    role: 'PHYSICIAN',
    title: 'Attending Physician / Specialist',
    description: 'Upload patient records, generate SHA-256 vault hashes, trigger Vapi voice outreach.',
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-300',
    permissions: ['upload_records', 'verify_records', 'trigger_voice_ai', 'view_patient_adherence'],
  },
  {
    role: 'AUDITOR',
    title: 'HIPAA & Compliance Auditor',
    description: 'Read-only zero-trust verification of Merkle tree logs and tamper-detection receipts.',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    permissions: ['verify_records', 'view_audit_logs', 'inspect_merkle_trees'],
  },
  {
    role: 'PATIENT',
    title: 'Patient Account',
    description: 'View personal medical records, verify cryptographic integrity, and schedule appointments.',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    permissions: ['view_own_records', 'verify_own_records', 'schedule_voice_appointments'],
  },
];

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile;
  loading: boolean;
  loginWithGoogle: (selectedRole?: StaffRole) => Promise<void>;
  switchRoleCategory: (role: StaffRole) => void;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signupWithEmail: (email: string, pass: string, name: string, role: StaffRole) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile>({
    uid: 'physician-01',
    email: 'm.sterling@metrohealth.org',
    displayName: 'Dr. Marcus Sterling',
    role: 'PHYSICIAN',
    tenantId: 'TENANT-CLINIC-METRO',
    tenantName: 'Metropolitan Health Systems',
    title: 'Attending Physician',
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-300',
    permissions: ['upload_records', 'verify_records', 'trigger_voice_ai', 'view_patient_adherence'],
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setProfile((prev) => ({
          ...prev,
          uid: firebaseUser.uid,
          email: firebaseUser.email || prev.email,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || prev.displayName,
          photoURL: firebaseUser.photoURL || undefined,
        }));
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async (selectedRole: StaffRole = 'PHYSICIAN') => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const categoryInfo = STAFF_ROLE_CATEGORIES.find((c) => c.role === selectedRole) || STAFF_ROLE_CATEGORIES[1];
    if (result.user) {
      setProfile({
        uid: result.user.uid,
        email: result.user.email || 'user@apexhealth.org',
        displayName: result.user.displayName || 'Authorized User',
        photoURL: result.user.photoURL || undefined,
        role: selectedRole,
        tenantId: 'TENANT-CLINIC-METRO',
        tenantName: 'Metropolitan Health Systems',
        title: categoryInfo.title,
        badgeColor: categoryInfo.badgeColor,
        permissions: categoryInfo.permissions,
      });
    }
  };

  const switchRoleCategory = (role: StaffRole) => {
    const categoryInfo = STAFF_ROLE_CATEGORIES.find((c) => c.role === role) || STAFF_ROLE_CATEGORIES[1];
    setProfile((prev) => ({
      ...prev,
      role,
      title: categoryInfo.title,
      badgeColor: categoryInfo.badgeColor,
      permissions: categoryInfo.permissions,
    }));
  };

  const loginWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signupWithEmail = async (email: string, pass: string, name: string, role: StaffRole) => {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    const categoryInfo = STAFF_ROLE_CATEGORIES.find((c) => c.role === role) || STAFF_ROLE_CATEGORIES[1];
    const newProfile: UserProfile = {
      uid: cred.user.uid,
      email: cred.user.email || email,
      displayName: name,
      role,
      tenantId: 'TENANT-CLINIC-METRO',
      tenantName: 'Metropolitan Health Systems',
      title: categoryInfo.title,
      badgeColor: categoryInfo.badgeColor,
      permissions: categoryInfo.permissions,
    };
    setProfile(newProfile);
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Signout note:', e);
    }
  };

  const hasPermission = (permission: string) => {
    return profile.permissions.includes(permission) || profile.role === 'CLINIC_ADMIN';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        loginWithGoogle,
        switchRoleCategory,
        loginWithEmail,
        signupWithEmail,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
