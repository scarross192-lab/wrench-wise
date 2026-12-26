import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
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
        {/* Top Account Bar */}
        <View style={styles.topBar}>
          <Text style={styles.userStatus}>
            {session?.user ? session.user.email : 'Guest Mode'}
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

        {/* Hero Brand Header (Matching Your Mockup) */}
        <View style={styles.heroCard}>
          <Image
            source={require('../../assets/images/icon.png')}
            style={styles.heroLogo}
            resizeMode="contain"
          />
          <Text style={styles.brandTitle}>
            Wrench <Text style={styles.brandTitleAccent}>Wise</Text>
          </Text>
          <Text style={styles.tagline}>
            For when your car throws a <Text style={styles.taglineAccent}>wrench</Text> in your plans.
          </Text>

          {/* Beginner vs Pro Toggle */}
          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[styles.modeButton, skillMode === 'beginner' && styles.modeButtonActive]}
              onPress={() => setSkillMode('beginner')}
            >
              <Text style={[styles.modeText, skillMode === 'beginner' && styles.modeTextActive]}>
                Beginner Mode
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeButton, skillMode === 'pro' && styles.modeButtonActive]}
              onPress={() => setSkillMode('pro')}
            >
              <Text style={[styles.modeText, skillMode === 'pro' && styles.modeTextActive]}>
                Pro Mechanic
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* Stacked Menu Cards (Matching Your Phone Mockup) */}
        <TouchableOpacity
          style={styles.menuRowCard}
          onPress={() => router.push(session?.user ? '/add-vehicle' : '/auth')}
        >
          <View style={styles.menuIconBox}>
            <Text style={styles.menuIcon}>🚘</Text>
          </View>
          <View style={styles.menuTextCol}>
            <Text style={styles.menuTitle}>My Garage & VIN Decoder</Text>
            <Text style={styles.menuSub}>
              {vehicles.length > 0
                ? `${vehicles.length} vehicle(s) saved • Tap to add another`
                : 'Scan/enter VIN or view your saved vehicles'}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuRowCard}
          onPress={() => router.push('/identify-part')}
        >
          <View style={styles.menuIconBox}>
            <Text style={styles.menuIcon}>📷</Text>
          </View>
          <View style={styles.menuTextCol}>
            <Text style={styles.menuTitle}>Scan & Identify</Text>
            <Text style={styles.menuSub}>
              {skillMode === 'beginner'
                ? 'Photo scan parts or explore under-hood zones'
                : 'Component ID, system location & failure indicators'}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuRowCard}
          onPress={() => router.push('/troubleshoot')}
        >
          <View style={styles.menuIconBox}>
            <Text style={styles.menuIcon}>🔧</Text>
          </View>
          <View style={styles.menuTextCol}>
            <Text style={styles.menuTitle}>Repair Center</Text>
            <Text style={styles.menuSub}>
              {skillMode === 'beginner'
                ? 'Step-by-step guides & plain-English fixes'
                : 'Diagnostics, torque specs & service procedures'}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuRowCard}
          onPress={() => router.push('/compare-parts')}
        >
          <View style={styles.menuIconBox}>
            <Text style={styles.menuIcon}>🛒</Text>
          </View>
          <View style={styles.menuTextCol}>
            <Text style={styles.menuTitle}>Parts & Shopping</Text>
            <Text style={styles.menuSub}>
              Compare AutoZone, O’Reilly & RockAuto prices
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        {/* Active Garage List */}
        {session?.user && (
          <View style={styles.garageSection}>
            <View style={styles.garageHeader}>
              <Text style={styles.garageHeading}>Saved Vehicles</Text>
              <TouchableOpacity onPress={() => router.push('/add-vehicle')}>
                <Text style={styles.addLink}>+ Add Vehicle</Text>
              </TouchableOpacity>
            </View>

            {loadingGarage ? (
              <ActivityIndicator color={Colors.electricBlue} />
            ) : vehicles.length === 0 ? (
              <Text style={styles.emptyText}>
                No cars in your garage yet. Tap "+ Add Vehicle" above to decode a VIN!
              </Text>
            ) : (
              vehicles.map((v) => (
                <View key={v.id} style={styles.vehicleCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.vehicleName}>
                      {v.nickname ? `${v.nickname} — ` : ''}
                      {v.year} {v.make} {v.model}
                    </Text>
                    <Text style={styles.vehicleSpec}>
                      {[v.trim, v.engine, v.mileage ? `${v.mileage.toLocaleString()} mi` : null]
                        .filter(Boolean)
                        .join(' • ') || 'Standard configuration'}
                    </Text>
                    {v.vin ? <Text style={styles.vehicleVin}>VIN: {v.vin}</Text> : null}
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteVehicle(v.id)}
                    style={styles.removeBtn}
                  >
                    <Text style={styles.removeBtnText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Bottom Tab Bar (Matching Your Mockup) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.replace('/')}>
          <Text style={styles.navIconActive}>🏠</Text>
          <Text style={styles.navLabelActive}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/identify-part')}>
          <Text style={styles.navIcon}>📷</Text>
          <Text style={styles.navLabel}>Scan</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push(session?.user ? '/add-vehicle' : '/auth')}
        >
          <Text style={styles.navIcon}>🚘</Text>
          <Text style={styles.navLabel}>Garage</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push('/auth')}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.navy },
  container: { padding: 18, paddingBottom: 90, maxWidth: 650, width: '100%', alignSelf: 'center' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  userStatus: { color: '#CBD5E1', fontSize: 12 },
  authPill: { backgroundColor: Colors.slate, borderWidth: 1, borderColor: Colors.electricBlue, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  authPillText: { color: Colors.electricBlue, fontWeight: '700', fontSize: 12 },
  heroCard: { backgroundColor: '#071530', borderRadius: 18, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#1E3A6E', marginBottom: 18 },
  heroLogo: { width: 92, height: 92, borderRadius: 20, marginBottom: 10 },
  brandTitle: { color: Colors.white, fontSize: 30, fontWeight: '900', letterSpacing: 0.5 },
  brandTitleAccent: { color: Colors.electricBlue },
  tagline: { color: '#E2E8F0', fontSize: 13, fontStyle: 'italic', textAlign: 'center', marginTop: 4, marginBottom: 16 },
  taglineAccent: { color: Colors.electricBlue, fontWeight: '700' },
  modeRow: { flexDirection: 'row', backgroundColor: Colors.navy, borderRadius: 10, padding: 4, width: '100%', maxWidth: 320, borderWidth: 1, borderColor: '#263852' },
  modeButton: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  modeButtonActive: { backgroundColor: Colors.electricBlue },
  modeText: { color: Colors.textMuted, fontWeight: '700', fontSize: 12 },
  modeTextActive: { color: Colors.navy },
  menuRowCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.slate, borderRadius: 14, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: '#364F73' },
  menuIconBox: { width: 46, height: 46, borderRadius: 12, backgroundColor: Colors.navy, borderWidth: 1, borderColor: Colors.electricBlue, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  menuIcon: { fontSize: 22 },
  menuTextCol: { flex: 1 },
  menuTitle: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  menuSub: { color: '#CBD5E1', fontSize: 12, marginTop: 3 },
  chevron: { color: Colors.electricBlue, fontSize: 26, fontWeight: '700', marginLeft: 8 },
  garageSection: { backgroundColor: Colors.slate, borderRadius: 14, padding: 16, marginTop: 8, borderWidth: 1, borderColor: '#364F73' },
  garageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  garageHeading: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  addLink: { color: Colors.electricBlue, fontSize: 13, fontWeight: '700' },
  emptyText: { color: '#CBD5E1', fontSize: 13 },
  vehicleCard: { backgroundColor: Colors.navy, borderRadius: 10, padding: 12, marginTop: 8, borderWidth: 1, borderColor: '#364F73', flexDirection: 'row', alignItems: 'center', gap: 10 },
  vehicleName: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  vehicleSpec: { color: '#CBD5E1', fontSize: 12, marginTop: 2 },
  vehicleVin: { color: Colors.electricBlue, fontSize: 11, marginTop: 3, fontFamily: 'monospace' },
  removeBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, borderWidth: 1, borderColor: Colors.danger },
  removeBtnText: { color: Colors.danger, fontSize: 11, fontWeight: '700' },
  bottomNav: { flexDirection: 'row', backgroundColor: '#071530', borderTopWidth: 1, borderTopColor: '#1E3A6E', paddingVertical: 10, paddingHorizontal: 12, justifyContent: 'space-around' },
  navItem: { alignItems: 'center' },
  navIconActive: { fontSize: 20 },
  navLabelActive: { color: Colors.electricBlue, fontSize: 11, fontWeight: '800', marginTop: 2 },
  navIcon: { fontSize: 20, opacity: 0.75 },
  navLabel: { color: '#94A3B8', fontSize: 11, fontWeight: '600', marginTop: 2 },
});
