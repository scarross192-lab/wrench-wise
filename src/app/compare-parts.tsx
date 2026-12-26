import React, { useEffect, useState } from 'react';
import { Platform,
  Linking,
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
import { VehicleRecord } from '../lib/vinDecoder';
import { Colors } from '../theme/colors';

const POPULAR_PARTS = [
  'Brake Pads & Rotors',
  'Alternator',
  'Starter Motor',
  'Battery',
  'Spark Plugs',
  'Oil Filter',
  'Serpentine Belt',
  'Oxygen (O2) Sensor',
];

export default function ComparePartsScreen() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleRecord | null>(null);
  const [partQuery, setPartQuery] = useState('');

  useEffect(() => {
    async function loadGarage() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('Vehicles')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && data.length > 0) {
        const list = data as VehicleRecord[];
        setVehicles(list);
        setSelectedVehicle(list[0]);
      }
    }
    loadGarage();
  }, []);

  const vehiclePrefix = selectedVehicle
    ? `${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model}`
    : '';

  const fullSearchTerm = [vehiclePrefix, partQuery.trim()]
    .filter(Boolean)
    .join(' ');

  function openRetailer(store: 'autozone' | 'oreilly' | 'rockauto') {
    const query = encodeURIComponent(fullSearchTerm || 'auto parts');
    const urls = {
      autozone: 'https://autozone.com' + query,
      oreilly: 'https://oreillyauto.com' + query,
      rockauto: 'https://rockauto.com' + query,
    };
    const url = urls[store];
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      Linking.openURL(url);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back to Home</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.title}>Compare Replacement Parts</Text>
          <Text style={styles.subtitle}>
            Pick your vehicle and part to compare prices across trusted stores.
          </Text>

          {/* Active Vehicle Selector */}
          <Text style={styles.label}>1. Active Vehicle from My Garage</Text>
          {vehicles.length === 0 ? (
            <TouchableOpacity
              style={styles.emptyVehicleBox}
              onPress={() => router.push('/add-vehicle')}
            >
              <Text style={styles.emptyVehicleText}>
                No car selected yet — Tap here to add a vehicle for exact fitment
              </Text>
            </TouchableOpacity>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipRow}
            >
              {vehicles.map((v) => {
                const isSelected = selectedVehicle?.id === v.id;
                return (
                  <TouchableOpacity
                    key={v.id}
                    style={[styles.chip, isSelected && styles.chipActive]}
                    onPress={() => setSelectedVehicle(v)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextActive,
                      ]}
                    >
                      {v.year} {v.make} {v.model}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
          {/* Part Name or Number Input */}
          <Text style={styles.label}>2. Part Name or Part Number</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Alternator, Front Brake Pads, Duralast..."
            placeholderTextColor={Colors.textMuted}
            value={partQuery}
            onChangeText={setPartQuery}
          />

          {/* Quick-Tap Common Parts */}
          <Text style={styles.helperLabel}>Popular Parts (Tap to fill):</Text>
          <View style={styles.tagWrap}>
            {POPULAR_PARTS.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.partTag}
                onPress={() => setPartQuery(item)}
              >
                <Text style={styles.partTagText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Search Preview Banner */}
          <View style={styles.previewBox}>
            <Text style={styles.previewLabel}>Ready to search for:</Text>
            <Text style={styles.previewValue}>
              {fullSearchTerm || 'Select a car and enter a part above'}
            </Text>
          </View>

          {/* Retailer Comparison Cards */}
          <Text style={styles.label}>3. Compare Prices & Availability</Text>

          <TouchableOpacity
            style={styles.storeCard}
            onPress={() => openRetailer('autozone')}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.storeName}>AutoZone</Text>
              <Text style={styles.storeDesc}>
                Same-day local store pickup & free loan-a-tool check
              </Text>
            </View>
            <Text style={styles.storeArrow}>Search →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.storeCard}
            onPress={() => openRetailer('oreilly')}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.storeName}>O’Reilly Auto Parts</Text>
              <Text style={styles.storeDesc}>
                Local inventory check, OEM & aftermarket options
              </Text>
            </View>
            <Text style={styles.storeArrow}>Search →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.storeCard}
            onPress={() => openRetailer('rockauto')}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.storeName}>RockAuto</Text>
              <Text style={styles.storeDesc}>
                Wholesale warehouse pricing & economy-to-OEM tiers
              </Text>
            </View>
            <Text style={styles.storeArrow}>Search →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.navy },
  container: { padding: 20, paddingBottom: 40, maxWidth: 650, width: '100%', alignSelf: 'center' },
  backBtn: { marginBottom: 16 },
  backText: { color: Colors.electricBlue, fontSize: 15, fontWeight: '600' },
  card: { backgroundColor: Colors.slate, borderRadius: 16, padding: 22, borderWidth: 1, borderColor: '#364F73' },
  title: { color: Colors.white, fontSize: 22, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: '#CBD5E1', fontSize: 14, marginBottom: 20 },
  label: { color: Colors.white, fontSize: 14, fontWeight: '700', marginBottom: 8, marginTop: 6 },
  helperLabel: { color: '#CBD5E1', fontSize: 12, marginTop: 10, marginBottom: 8 },
  emptyVehicleBox: { backgroundColor: Colors.navy, borderWidth: 1, borderColor: Colors.electricBlue, borderRadius: 10, padding: 12, marginBottom: 14 },
  emptyVehicleText: { color: Colors.electricBlue, fontSize: 13, fontWeight: '600' },
  chipRow: { flexDirection: 'row', marginBottom: 14 },
  chip: { backgroundColor: Colors.navy, borderWidth: 1, borderColor: '#364F73', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipActive: { backgroundColor: Colors.electricBlue, borderColor: Colors.electricBlue },
  chipText: { color: Colors.white, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: Colors.navy, fontWeight: '800' },
  input: { backgroundColor: Colors.navy, color: Colors.white, borderWidth: 1, borderColor: '#364F73', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  partTag: { backgroundColor: Colors.navy, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: '#364F73' },
  partTagText: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
  previewBox: { backgroundColor: Colors.navy, borderRadius: 10, padding: 12, borderLeftWidth: 4, borderLeftColor: Colors.electricBlue, marginBottom: 18 },
  previewLabel: { color: Colors.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8 },
  previewValue: { color: Colors.white, fontSize: 15, fontWeight: '700', marginTop: 3 },
  storeCard: { backgroundColor: Colors.navy, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#364F73', flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  storeName: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  storeDesc: { color: '#CBD5E1', fontSize: 12, marginTop: 3 },
  storeArrow: { color: Colors.electricBlue, fontSize: 14, fontWeight: '800', marginLeft: 10 },
});
