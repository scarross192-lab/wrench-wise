import React, { useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import {
  CarPartInfo,
  PARTS_CATALOG,
  UNDER_HOOD_ZONES,
} from '../data/partsCatalog';
import { Colors } from '../theme/colors';

export default function IdentifyPartScreen() {
  const router = useRouter();
  const [skillMode, setSkillMode] = useState<'beginner' | 'pro'>('beginner');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<string>('All');
  const [searchText, setSearchText] = useState('');
  const [selectedPart, setSelectedPart] = useState<CarPartInfo | null>(null);

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function pickFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  const matchingParts = PARTS_CATALOG.filter((part) => {
    const matchesZone = selectedZone === 'All' || part.zone === selectedZone;
    const q = searchText.trim().toLowerCase();
    const matchesQuery =
      !q ||
      part.name.toLowerCase().includes(q) ||
      part.looksLike.toLowerCase().includes(q) ||
      part.failureSigns.some((s) => s.toLowerCase().includes(q));
    return matchesZone && matchesQuery;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity
          onPress={() => (selectedPart ? setSelectedPart(null) : router.back())}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>
            {selectedPart ? '← Back to Part Scanner' : '← Back to Home'}
          </Text>
        </TouchableOpacity>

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
        {!selectedPart ? (
          <View style={styles.card}>
            <Text style={styles.title}>Scan & Identify a Part</Text>
            <Text style={styles.subtitle}>
              Snap a photo of any mystery part or pick where you see it under the hood—no year or model required.
            </Text>

            <View style={styles.scanRow}>
              <TouchableOpacity style={styles.scanBtnPrimary} onPress={takePhoto}>
                <Text style={styles.scanBtnPrimaryText}>📷 Scan with Camera</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.scanBtnSecondary}
                onPress={pickFromGallery}
              >
                <Text style={styles.scanBtnSecondaryText}>🖼️ Upload Photo</Text>
              </TouchableOpacity>
            </View>

            {photoUri && (
              <View style={styles.previewCard}>
                <Image source={{ uri: photoUri }} style={styles.previewImage} />
                <Text style={styles.previewHint}>
                  Photo captured! Match its location or shape below to view specs and replacement prices.
                </Text>
                <TouchableOpacity onPress={() => setPhotoUri(null)}>
                  <Text style={styles.clearPhotoText}>Clear Photo</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.label}>Where is the part located?</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipRow}
            >
              {['All', ...UNDER_HOOD_ZONES].map((zone) => {
                const active = selectedZone === zone;
                return (
                  <TouchableOpacity
                    key={zone}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setSelectedZone(zone)}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {zone}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TextInput
              style={styles.input}
              placeholder="Describe look or issue (e.g. belt, cylinder, squeal)..."
              placeholderTextColor={Colors.textMuted}
              value={searchText}
              onChangeText={setSearchText}
            />

            {matchingParts.map((part) => (
              <TouchableOpacity
                key={part.id}
                style={styles.partCard}
                onPress={() => setSelectedPart(part)}
              >
                <Text style={styles.zoneTag}>{part.zone}</Text>
                <Text style={styles.partName}>
                  {part.emoji} {part.name}
                </Text>
                <Text style={styles.partLook}>Looks like: {part.looksLike}</Text>
                <Text style={styles.inspectLink}>Inspect Part Details →</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.zoneTag}>{selectedPart.zone}</Text>
            <Text style={styles.title}>
              {selectedPart.emoji} {selectedPart.name}
            </Text>

            {photoUri && (
              <Image source={{ uri: photoUri }} style={styles.previewImage} />
            )}

            <Text style={styles.sectionLabel}>What It Looks Like</Text>
            <Text style={styles.bodyText}>{selectedPart.looksLike}</Text>

            <Text style={styles.sectionLabel}>
              {skillMode === 'beginner' ? 'What It Does' : 'Technical Function'}
            </Text>
            <Text style={styles.bodyText}>
              {skillMode === 'beginner'
                ? selectedPart.whatItDoesBeginner
                : selectedPart.whatItDoesPro}
            </Text>

            <Text style={styles.sectionLabel}>Common Signs It Is Failing</Text>
            {selectedPart.failureSigns.map((sign) => (
              <Text key={sign} style={styles.bulletText}>
                • {sign}
              </Text>
            ))}

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => router.push('/compare-parts')}
            >
              <Text style={styles.primaryBtnText}>
                🛒 Find & Compare Prices for {selectedPart.name}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.navy },
  container: { padding: 20, paddingBottom: 40, maxWidth: 700, width: '100%', alignSelf: 'center' },
  backBtn: { marginBottom: 14 },
  backText: { color: Colors.electricBlue, fontSize: 15, fontWeight: '600' },
  modeRow: { flexDirection: 'row', backgroundColor: Colors.slate, borderRadius: 10, padding: 4, marginBottom: 16, borderWidth: 1, borderColor: '#364F73' },
  modeButton: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  modeButtonActive: { backgroundColor: Colors.electricBlue },
  modeText: { color: Colors.textMuted, fontWeight: '700', fontSize: 13 },
  modeTextActive: { color: Colors.navy },
  card: { backgroundColor: Colors.slate, borderRadius: 16, padding: 22, borderWidth: 1, borderColor: '#364F73' },
  title: { color: Colors.white, fontSize: 22, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: '#CBD5E1', fontSize: 14, marginBottom: 18, lineHeight: 20 },
  scanRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  scanBtnPrimary: { flex: 1, backgroundColor: Colors.electricBlue, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  scanBtnPrimaryText: { color: Colors.navy, fontWeight: '800', fontSize: 14 },
  scanBtnSecondary: { flex: 1, backgroundColor: Colors.navy, borderWidth: 1, borderColor: Colors.electricBlue, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  scanBtnSecondaryText: { color: Colors.electricBlue, fontWeight: '800', fontSize: 14 },
  previewCard: { backgroundColor: Colors.navy, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.electricBlue, marginBottom: 16 },
  previewImage: { width: '100%', height: 200, borderRadius: 10, marginBottom: 10 },
  previewHint: { color: '#CBD5E1', fontSize: 13, lineHeight: 18, marginBottom: 6 },
  clearPhotoText: { color: Colors.danger, fontSize: 12, fontWeight: '700' },
  label: { color: Colors.white, fontSize: 14, fontWeight: '700', marginBottom: 8 },
  chipRow: { flexDirection: 'row', marginBottom: 14 },
  chip: { backgroundColor: Colors.navy, borderWidth: 1, borderColor: '#364F73', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipActive: { backgroundColor: Colors.electricBlue, borderColor: Colors.electricBlue },
  chipText: { color: Colors.white, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: Colors.navy, fontWeight: '800' },
  input: { backgroundColor: Colors.navy, color: Colors.white, borderWidth: 1, borderColor: '#364F73', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, marginBottom: 16 },
  partCard: { backgroundColor: Colors.navy, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#364F73', marginBottom: 12 },
  zoneTag: { color: Colors.electricBlue, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  partName: { color: Colors.white, fontSize: 17, fontWeight: '700', marginBottom: 6 },
  partLook: { color: '#CBD5E1', fontSize: 13, lineHeight: 18 },
  inspectLink: { color: Colors.electricBlue, fontSize: 13, fontWeight: '700', marginTop: 8 },
  sectionLabel: { color: Colors.electricBlue, fontSize: 14, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 16, marginBottom: 8 },
  bodyText: { color: Colors.white, fontSize: 14, lineHeight: 21 },
  bulletText: { color: '#CBD5E1', fontSize: 14, lineHeight: 21, marginBottom: 4 },
  primaryBtn: { backgroundColor: Colors.electricBlue, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 18 },
  primaryBtnText: { color: Colors.navy, fontSize: 15, fontWeight: '800' },
});
