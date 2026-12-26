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
import { decodeVinNhtsa } from '../lib/vinDecoder';
import { Colors } from '../theme/colors';

export default function AddVehicleScreen() {
  const router = useRouter();
  const [vin, setVin] = useState('');
  const [nickname, setNickname] = useState('');
  const [year, setYear] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [trim, setTrim] = useState('');
  const [engine, setEngine] = useState('');
  const [mileage, setMileage] = useState('');

  const [decoding, setDecoding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (title: string, msg: string) => {
    setNotice(`${title}: ${msg}`);
    if (Platform.OS !== 'web') {
      Alert.alert(title, msg);
    }
  };

  async function handleDecodeVin() {
    setNotice(null);
    if (!vin.trim()) {
      showNotice('Enter a VIN', 'Type or paste a 17-character VIN first.');
      return;
    }
    setDecoding(true);
    try {
      const decoded = await decodeVinNhtsa(vin);
      setYear(decoded.year);
      setMake(decoded.make);
      setModel(decoded.model);
      setTrim(decoded.trim);
      setEngine(decoded.engine);
      showNotice('VIN Decoded', `Found ${decoded.year} ${decoded.make} ${decoded.model}!`);
    } catch (err: any) {
      showNotice('VIN Lookup', err.message || 'Could not decode VIN.');
    } finally {
      setDecoding(false);
    }
  }

  async function handleSaveVehicle() {
    setNotice(null);
    const parsedYear = parseInt(year.trim(), 10);
    if (!parsedYear || !make.trim() || !model.trim()) {
      showNotice('Missing Info', 'Year, Make, and Model are required.');
      return;
    }

    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        showNotice('Sign In Required', 'Please sign in first to save vehicles to your garage.');
        setSaving(false);
        return;
      }

      const { error } = await supabase.from('Vehicles').insert({
        'user id': user.id,
        nickname: nickname.trim() || null,
        vin: vin.trim().toUpperCase() || null,
        year: parsedYear,
        make: make.trim(),
        model: model.trim(),
        trim: trim.trim() || null,
        engine: engine.trim() || null,
        mileage: mileage.trim() ? parseInt(mileage.trim(), 10) : null,
      });

      if (error) throw error;
      router.replace('/');
    } catch (err: any) {
      showNotice('Save Error', err.message || 'Could not save vehicle.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back to Garage</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.title}>Add a Vehicle</Text>
          <Text style={styles.subtitle}>
            Decode a 17-character VIN automatically or enter your vehicle details below.
          </Text>

          {notice && (
            <View style={styles.noticeBox}>
              <Text style={styles.noticeText}>{notice}</Text>
            </View>
          )}

          {/* VIN Decoder Box */}
          <Text style={styles.label}>VIN (Optional — Auto-Fills Details)</Text>
          <View style={styles.vinRow}>
            <TextInput
              style={[styles.input, styles.vinInput]}
              placeholder="17-character VIN"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="characters"
              maxLength={17}
              value={vin}
              onChangeText={setVin}
            />
            <TouchableOpacity
              style={styles.decodeBtn}
              onPress={handleDecodeVin}
              disabled={decoding}
            >
              {decoding ? (
                <ActivityIndicator color={Colors.navy} size="small" />
              ) : (
                <Text style={styles.decodeBtnText}>Decode</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Nickname (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Daily Driver, Work Truck"
              placeholderTextColor={Colors.textMuted}
              value={nickname}
              onChangeText={setNickname}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, styles.half]}>
              <Text style={styles.label}>Year *</Text>
              <TextInput
                style={styles.input}
                placeholder="2018"
                placeholderTextColor={Colors.textMuted}
                keyboardType="numeric"
                maxLength={4}
                value={year}
                onChangeText={setYear}
              />
            </View>
            <View style={[styles.field, styles.half]}>
              <Text style={styles.label}>Make *</Text>
              <TextInput
                style={styles.input}
                placeholder="Toyota"
                placeholderTextColor={Colors.textMuted}
                value={make}
                onChangeText={setMake}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.field, styles.half]}>
              <Text style={styles.label}>Model *</Text>
              <TextInput
                style={styles.input}
                placeholder="Camry"
                placeholderTextColor={Colors.textMuted}
                value={model}
                onChangeText={setModel}
              />
            </View>
            <View style={[styles.field, styles.half]}>
              <Text style={styles.label}>Trim</Text>
              <TextInput
                style={styles.input}
                placeholder="SE / XLE"
                placeholderTextColor={Colors.textMuted}
                value={trim}
                onChangeText={setTrim}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.field, styles.half]}>
              <Text style={styles.label}>Engine</Text>
              <TextInput
                style={styles.input}
                placeholder="2.5L 4-Cyl"
                placeholderTextColor={Colors.textMuted}
                value={engine}
                onChangeText={setEngine}
              />
            </View>
            <View style={[styles.field, styles.half]}>
              <Text style={styles.label}>Current Mileage</Text>
              <TextInput
                style={styles.input}
                placeholder="85000"
                placeholderTextColor={Colors.textMuted}
                keyboardType="numeric"
                value={mileage}
                onChangeText={setMileage}
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleSaveVehicle}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={Colors.navy} />
            ) : (
              <Text style={styles.primaryBtnText}>Save to My Garage</Text>
            )}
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
    paddingBottom: 40,
    maxWidth: 600,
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
  vinRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  vinInput: {
    flex: 1,
  },
  decodeBtn: {
    backgroundColor: Colors.electricBlue,
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  decodeBtnText: {
    color: Colors.navy,
    fontWeight: '800',
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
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
    marginTop: 8,
  },
  primaryBtnText: {
    color: Colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
});
