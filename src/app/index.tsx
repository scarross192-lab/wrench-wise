import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { VehicleRecord } from '../lib/vinDecoder';
import { Colors } from '../theme/colors';

export default function HomeScreen() {
  const router = useRouter();
  const [skillMode, setSkillMode] = useState<'beginner' | 'pro'>('beginner');
  const [session, setSession] = useState<Session | null>(null);
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [loadingGarage, setLoadingGarage] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchGarage = useCallback(async () => {
    if (!session?.user) {
      setVehicles([]);
      return;
    }
    setLoadingGarage(true);
    try {
      const { data, error } = await supabase
        .from('Vehicles')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setVehicles(data as VehicleRecord[]);
      }
    } finally {
      setLoadingGarage(false);
    }
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      fetchGarage();
    }, [fetchGarage])
  );

  async function handleSignOut() {
    await supabase.auth.signOut();
    setVehicles([]);
  }

  async function handleDeleteVehicle(id: string) {
    await supabase.from('Vehicles').delete().eq('id', id);
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topBar}>
          <Text style={styles.userStatus}>
            {session?.user ? `Signed in: ${session.user.email}` : 'Guest Mode'}
          </Text>
          {session?.user ? (
            <TouchableOpacity style={styles.authPill} onPress={handleSignOut}>
              <Text style={styles.authPillText}>Sign Out</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.authPill}
              onPress={() => router.push('/auth')}
            >
              <Text style={styles.authPillText}>Sign In / Sign Up</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.headerCard}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoIcon}>🔧⚙️</Text>
          </View>
          <Text style={styles.brandTitle}>WRENCH WISE</Text>
          <Text style={styles.tagline}>
            "For when your car throws a wrench in your plans."
          </Text>

          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[
                styles.modeButton,
                skillMode === 'beginner' && styles.modeButtonActive,
              ]}
              onPress={() => setSkillMode('beginner')}
            >
              <Text
                style={[
                  styles.modeText,
                  skillMode === 'beginner' && styles.modeTextActive,
                ]}
              >
                Beginner Mode
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modeButton,
                skillMode === 'pro' && styles.modeButtonActive,
              ]}
              onPress={() => setSkillMode('pro')}
            >
              <Text
                style={[
                  styles.modeText,
                  skillMode === 'pro' && styles.modeTextActive,
                ]}
              >
                Pro Mechanic
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.garageCard}>
          <View style={styles.garageHeader}>
            <Text style={styles.garageTitle}>My Garage</Text>
            <TouchableOpacity
              style={styles.electricPill}
              onPress={() =>
                router.push(session?.user ? '/add-vehicle' : '/auth')
              }
            >
              <Text style={styles.electricPillText}>+ Add Vehicle</Text>
            </TouchableOpacity>
          </View>

          {!session?.user ? (
            <Text style={styles.garageEmptyText}>
              Sign in or create a free account to decode VINs and save vehicles
              to your personal garage.
            </Text>
          ) : loadingGarage ? (
            <ActivityIndicator
              color={Colors.electricBlue}
              style={{ marginVertical: 14 }}
            />
          ) : vehicles.length === 0 ? (
            <Text style={styles.garageEmptyText}>
              No vehicles saved yet. Tap "+ Add Vehicle" to decode a VIN or add
              your first car.
            </Text>
          ) : (
            vehicles.map((v) => (
              <View key={v.id} style={styles.vehicleItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.vehicleTitle}>
                    {v.nickname ? `${v.nickname} — ` : ''}
                    {v.year} {v.make} {v.model}
                  </Text>
                  <Text style={styles.vehicleMeta}>
                    {[
                      v.trim,
                      v.engine,
                      v.mileage ? `${v.mileage.toLocaleString()} mi` : null,
                    ]
                      .filter(Boolean)
                      .join(' • ') || 'Standard configuration'}
                  </Text>
                  {v.vin ? (
                    <Text style={styles.vehicleVin}>VIN: {v.vin}</Text>
                  ) : null}
                </View>
                <TouchableOpacity
                  onPress={() => handleDeleteVehicle(v.id)}
                  style={styles.deleteBtn}
                >
                  <Text style={styles.deleteBtnText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <Text style={styles.sectionHeading}>What do you need help with?</Text>

        <View style={styles.grid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() =>
              router.push(session?.user ? '/add-vehicle' : '/auth')
            }
          >
            <Text style={styles.cardEmoji}>📷</Text>
            <Text style={styles.cardTitle}>Decode VIN / Vehicle</Text>
            <Text style={styles.cardDesc}>
              {skillMode === 'beginner'
                ? 'Enter a 17-character VIN or your car details to add it to your garage.'
                : 'NHTSA VIN decode, YMMT lookup, and powertrain spec sheet.'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.cardEmoji}>🔍</Text>
            <Text style={styles.cardTitle}>Identify a Part</Text>
            <Text style={styles.cardDesc}>
              {skillMode === 'beginner'
                ? 'Take a picture of any mystery part under the hood to see what it does.'
                : 'AI component recognition, OEM diagrams, and system location.'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.cardEmoji}>🛠️</Text>
            <Text style={styles.cardTitle}>Fix & Troubleshoot</Text>
            <Text style={styles.cardDesc}>
              {skillMode === 'beginner'
                ? 'Plain-English guides for weird noises, leaks, and dashboard lights.'
                : 'Diagnostic trees, torque specs, and step-by-step service procedures.'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.cardEmoji}>🛒</Text>
            <Text style={styles.cardTitle}>Compare Parts</Text>
            <Text style={styles.cardDesc}>
              {skillMode === 'beginner'
                ? 'Find the exact part that fits your car and compare store prices.'
                : 'Cross-reference part numbers across AutoZone, O’Reilly & RockAuto.'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.navy },
  container: { padding: 20, paddingBottom: 40, maxWidth: 800, width: '100%', alignSelf: 'center' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  userStatus: { color: '#CBD5E1', fontSize: 13 },
  authPill: { backgroundColor: Colors.slate, borderWidth: 1, borderColor: Colors.electricBlue, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  authPillText: { color: Colors.electricBlue, fontWeight: '700', fontSize: 13 },
  headerCard: { backgroundColor: Colors.slate, borderRadius: 16, padding: 22, alignItems: 'center', borderWidth: 1, borderColor: '#364F73', marginBottom: 20 },
  logoBadge: { backgroundColor: Colors.navy, width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: Colors.electricBlue, marginBottom: 12 },
  logoIcon: { fontSize: 26 },
  brandTitle: { color: Colors.white, fontSize: 28, fontWeight: '800', letterSpacing: 1.5 },
  tagline: { color: Colors.electricBlue, fontSize: 14, fontStyle: 'italic', textAlign: 'center', marginTop: 6, marginBottom: 18 },
  modeRow: { flexDirection: 'row', backgroundColor: Colors.navy, borderRadius: 10, padding: 4, width: '100%', maxWidth: 340 },
  modeButton: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  modeButtonActive: { backgroundColor: Colors.electricBlue },
  modeText: { color: Colors.textMuted, fontWeight: '700', fontSize: 13 },
  modeTextActive: { color: Colors.navy },
  garageCard: { backgroundColor: Colors.slate, borderRadius: 14, padding: 18, borderWidth: 1, borderColor: Colors.electricBlue, marginBottom: 24 },
  garageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  garageTitle: { color: Colors.white, fontSize: 18, fontWeight: '700' },
  electricPill: { backgroundColor: Colors.electricBlue, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  electricPillText: { color: Colors.navy, fontWeight: '800', fontSize: 13 },
  garageEmptyText: { color: '#CBD5E1', fontSize: 14, lineHeight: 20 },
  vehicleItem: { backgroundColor: Colors.navy, borderRadius: 10, padding: 14, marginTop: 10, borderWidth: 1, borderColor: '#364F73', flexDirection: 'row', alignItems: 'center', gap: 10 },
  vehicleTitle: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  vehicleMeta: { color: '#CBD5E1', fontSize: 13, marginTop: 3 },
  vehicleVin: { color: Colors.electricBlue, fontSize: 12, marginTop: 4, fontFamily: 'monospace' },
  deleteBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: Colors.danger },
  deleteBtnText: { color: Colors.danger, fontSize: 12, fontWeight: '700' },
  sectionHeading: { color: Colors.white, fontSize: 18, fontWeight: '700', marginBottom: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 },
  actionCard: { backgroundColor: Colors.slate, borderRadius: 14, padding: 18, width: '48%', minWidth: 155, borderWidth: 1, borderColor: '#364F73' },
  cardEmoji: { fontSize: 28, marginBottom: 10 },
  cardTitle: { color: Colors.white, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  cardDesc: { color: '#CBD5E1', fontSize: 13, lineHeight: 18 },
});
