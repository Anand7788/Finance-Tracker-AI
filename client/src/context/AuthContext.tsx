import React, { createContext, useState, useEffect, useContext } from 'react';
import * as SecureStore from 'expo-secure-store';
// Import the compat firebase instance we configured. 
// Note: We need the full firebase namespace for Auth Providers
import firebase, { auth } from '../config/firebase';
import { Alert } from 'react-native';

// Custom User Interface extending basic data
interface User {
    _id: string;
    name: string;
    email: string | null;
    avatar?: string | null;
    phoneNumber?: string | null;
}

interface AuthContextData {
    user: User | null;
    loading: boolean;
    loginWithGoogle: (idToken: string) => Promise<void>;
    loginWithEmail: (email: string, pass: string) => Promise<void>;
    registerWithEmail: (name: string, email: string, pass: string) => Promise<void>;
    sendOtp: (phoneNumber: string, verifier: any) => Promise<void>;
    verifyOtp: (code: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [verificationId, setVerificationId] = useState<string | null>(null);

    // Persist Session Listener
    useEffect(() => {
        // Compat API: auth.onAuthStateChanged
        const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
            if (firebaseUser) {
                // User is signed in
                const mappedUser: User = {
                    _id: firebaseUser.uid,
                    name: firebaseUser.displayName || 'User',
                    email: firebaseUser.email,
                    avatar: firebaseUser.photoURL,
                    phoneNumber: firebaseUser.phoneNumber
                };
                setUser(mappedUser);
                await SecureStore.setItemAsync('user_session', 'active'); // Marker
            } else {
                // User is signed out
                setUser(null);
                await SecureStore.deleteItemAsync('user_session');
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // 1. Google Sign-In (Credential Exchange)
    async function loginWithGoogle(idToken: string) {
        try {
            // Compat API: firebase.auth.GoogleAuthProvider
            const credential = firebase.auth.GoogleAuthProvider.credential(idToken);
            await auth.signInWithCredential(credential);
        } catch (error) {
            console.error('Google Auth Error:', error);
            throw error;
        }
    }

    // 2. Email Login
    async function loginWithEmail(email: string, pass: string) {
        try {
            await auth.signInWithEmailAndPassword(email, pass);
        } catch (error: any) {
            console.log("Login Error Code:", error.code);

            // If invalid credential, we need to check if it's WRONG PASSWORD or USER DOES NOT EXIST
            if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                try {
                    // Check if user exists
                    const methods = await auth.fetchSignInMethodsForEmail(email);
                    if (methods.length === 0) {
                        // User allows creation? No, this means user DOES NOT EXIST.
                        const customError = new Error('User not found');
                        (customError as any).code = 'USER_NOT_FOUND';
                        throw customError;
                    } else {
                        throw new Error('Invalid email or password.');
                    }
                } catch (checkError: any) {
                    // If checkError is the custom one, rethrow it
                    if (checkError.code === 'USER_NOT_FOUND') throw checkError;
                    // Otherwise default to invalid cred
                    throw new Error('Invalid email or password.');
                }
            }
            throw error;
        }
    }

    // 3. Email Registration
    async function registerWithEmail(name: string, email: string, pass: string) {
        try {
            const userCredential = await auth.createUserWithEmailAndPassword(email, pass);
            // Update Profile Name immediately
            if (userCredential.user) {
                // Compat API: user.updateProfile
                await userCredential.user.updateProfile({ displayName: name });
                // Force state update locally to show name immediately if needed
                setUser(prev => prev ? { ...prev, name } : null);
            }
        } catch (error: any) {
            if (error.code === 'auth/email-already-in-use') throw new Error('Email already registered.');
            throw error;
        }
    }

    // 4. Send OTP (Mobile Auth)
    // Note: We accept the verifier from the UI because it relies on the Rendered Modal Ref
    async function sendOtp(phoneNumber: string, verifier: any) {
        try {
            const provider = new firebase.auth.PhoneAuthProvider();
            const verificationId = await provider.verifyPhoneNumber(
                phoneNumber,
                verifier
            );
            setVerificationId(verificationId);
        } catch (error) {
            console.error('OTP Send Error:', error);
            throw error;
        }
    }

    // 5. Verify OTP
    async function verifyOtp(code: string) {
        if (!verificationId) throw new Error('No verification ID found. Request OTP first.');
        try {
            const credential = firebase.auth.PhoneAuthProvider.credential(verificationId, code);
            await auth.signInWithCredential(credential);
        } catch (error) {
            throw error;
        }
    }

    // 5. Logout
    async function logout() {
        try {
            await auth.signOut();
        } catch (error) {
            console.error('Logout Error:', error);
        }
    }

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            loginWithGoogle,
            loginWithEmail,
            registerWithEmail,
            sendOtp,
            verifyOtp,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export function useAuth() {
    return useContext(AuthContext);
}
