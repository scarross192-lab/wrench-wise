import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';
import { Colors } from '../theme/colors';

export default function AuthScreen() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const showNotice = (title: string, msg: string) => {
    setStatusMessage(`${title}: ${msg}`);
    if (Platform.OS !== 'web') {
      Alert.alert(title, msg);
    }
  };

  async function handleAuth() {
    setStatusMessage(null);
    if (!email.trim() || !password.trim()) {
      showNotice('Missing Info', 'Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });

        if (error) throw error;

        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email: email.trim(),
            full_name: fullName.trim() || null,
            preferred_mode: 'beginner',
          });
        }

        if (data.session) {
          router.replace('/');
        } else {
          showNotice(
            'Account Created',
            'Check your email inbox to confirm your address, or log in now if confirmation is turned off.'
          );
          setIsSignUp(false);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;
        router.replace('/');
      }
    } catch (err: any) {
      showNotice('Authentication Error', err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back to Home</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.title}>
            {isSignUp ? 'Create Wrench Wise Account' : 'Welcome Back'}
          </Text>
          <Text style={styles.subtitle}>
            {isSignUp
              ? 'Save your vehicles, repair guides, and part lists in the cloud.'
              : 'Sign in to access your personal garage.'}
          </Text>

          {statusMessage && (
            <View style={styles.noticeBox}>
              <Text style={styles.noticeText}>{statusMessage}</Text>
            </View>
          )}

          {isSignUp && (
            <View style={styles.field}>
              <Text style={styles.label}>Your Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Alex Taylor"
                placeholderTextColor={Colors.textMuted}
                value={fullName}
                onChangeText={setFullName}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password (min 6 characters)</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.navy} />
            ) : (
              <Text style={styles.primaryBtnText}>
                {isSignUp ? 'Create Account' : 'Sign In'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchBtn}
            onPress={() => {
              setStatusMessage(null);
              setIsSignUp(!isSignUp);
            }}
          >
            <Text style={styles.switchText}>
              {isSignUp
                ? 'Already have an account? Sign In'
                : "Don't have an account? Sign Up"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  container: {
    padding: 20,
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
  },
  backBtn: {
    marginBottom: 16,
  },
  backText: {
    color: Colors.electricBlue,
    fontSize: 15,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.slate,
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: '#364F73',
  },
  title: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 6,
  },
  subtitle: {
    color: '#CBD5E1',
    fontSize: 14,
    marginBottom: 18,
  },
  noticeBox: {
    backgroundColor: Colors.navy,
    borderLeftWidth: 4,
    borderLeftColor: Colors.electricBlue,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  noticeText: {
    color: Colors.white,
    fontSize: 13,
    lineHeight: 18,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.navy,
    color: Colors.white,
    borderWidth: 1,
    borderColor: '#364F73',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  primaryBtn: {
    backgroundColor: Colors.electricBlue,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: {
    color: Colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  switchBtn: {
    marginTop: 16,
    alignItems: 'center',
  },
  switchText: {
    color: Colors.electricBlue,
    fontSize: 14,
    fontWeight: '600',
  },
});
