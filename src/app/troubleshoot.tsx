import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { REPAIR_GUIDES, RepairGuide } from '../data/repairGuides';
import { Colors } from '../theme/colors';

export default function TroubleshootScreen() {
  const router = useRouter();
  const [skillMode, setSkillMode] = useState<'beginner' | 'pro'>('beginner');
  const [search, setSearch] = useState('');
  const [selectedGuide, setSelectedGuide] = useState<RepairGuide | null>(null);

  const filteredGuides = REPAIR_GUIDES.filter((g) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      g.title.toLowerCase().includes(q) ||
      g.system.toLowerCase().includes(q) ||
      g.symptoms.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity
          onPress={() => (selectedGuide ? setSelectedGuide(null) : router.back())}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>
            {selectedGuide ? '← Back to All Symptoms' : '← Back to Home'}
          </Text>
        </TouchableOpacity>

        {/* Beginner vs Pro Toggle */}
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

        {!selectedGuide ? (
          <View style={styles.card}>
            <Text style={styles.title}>Fix & Troubleshoot</Text>
            <Text style={styles.subtitle}>
              Search by symptom, noise, or system for step-by-step repair help.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Search e.g. clicking, brakes, overheating, light..."
              placeholderTextColor={Colors.textMuted}
              value={search}
              onChangeText={setSearch}
            />

            {filteredGuides.map((guide) => (
              <TouchableOpacity
                key={guide.id}
                style={styles.guideItem}
                onPress={() => setSelectedGuide(guide)}
              >
                <Text style={styles.systemBadge}>{guide.system}</Text>
                <Text style={styles.guideTitle}>{guide.title}</Text>
                <Text style={styles.guidePreview}>
                  Symptoms: {guide.symptoms.join(' • ')}
                </Text>
                <Text style={styles.openLink}>Open Repair Guide →</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.systemBadge}>{selectedGuide.system}</Text>
            <Text style={styles.title}>{selectedGuide.title}</Text>

            {/* Safety Warning */}
            <View style={styles.warningBox}>
              <Text style={styles.warningTitle}>⚠️ Safety First</Text>
              <Text style={styles.warningText}>{selectedGuide.safetyWarning}</Text>
            </View>

            {/* Overview / Diagnostics */}
            <Text style={styles.sectionLabel}>
              {skillMode === 'beginner' ? 'What Is Happening' : 'Diagnostic Procedure'}
            </Text>
            <Text style={styles.bodyText}>
              {skillMode === 'beginner'
                ? selectedGuide.beginnerSummary
                : selectedGuide.proDiagnostics}
            </Text>

            {/* Possible Causes */}
            <Text style={styles.sectionLabel}>Possible Causes</Text>
            {selectedGuide.possibleCauses.map((cause) => (
              <Text key={cause} style={styles.bulletText}>
                • {cause}
              </Text>
            ))}

            {/* Tools & Torque Specs */}
            <Text style={styles.sectionLabel}>Tools & Specifications</Text>
            {selectedGuide.specsAndTools.map((spec) => (
              <Text key={spec} style={styles.bulletText}>
                • {spec}
              </Text>
            ))}

            {/* Step-by-Step Instructions */}
            <Text style={styles.sectionLabel}>Step-by-Step Instructions</Text>
            {selectedGuide.steps.map((step) => (
              <View key={step.title} style={styles.stepBox}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.bodyText}>
                  {skillMode === 'beginner' ? step.beginnerText : step.proText}
                </Text>
              </View>
            ))}

            {/* Jump straight to Compare Parts */}
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => router.push('/compare-parts')}
            >
              <Text style={styles.primaryBtnText}>
                🛒 Compare Prices for {selectedGuide.partKeyword}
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
  subtitle: { color: '#CBD5E1', fontSize: 14, marginBottom: 16 },
  input: { backgroundColor: Colors.navy, color: Colors.white, borderWidth: 1, borderColor: '#364F73', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, marginBottom: 16 },
  guideItem: { backgroundColor: Colors.navy, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#364F73', marginBottom: 12 },
  systemBadge: { color: Colors.electricBlue, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  guideTitle: { color: Colors.white, fontSize: 17, fontWeight: '700', marginBottom: 4 },
  guidePreview: { color: '#CBD5E1', fontSize: 13, lineHeight: 18 },
  openLink: { color: Colors.electricBlue, fontSize: 13, fontWeight: '700', marginTop: 8 },
  warningBox: { backgroundColor: '#2D1A1E', borderLeftWidth: 4, borderLeftColor: Colors.danger, padding: 12, borderRadius: 8, marginTop: 10, marginBottom: 16 },
  warningTitle: { color: '#FCA5A5', fontWeight: '800', fontSize: 13, marginBottom: 4 },
  warningText: { color: Colors.white, fontSize: 13, lineHeight: 19 },
  sectionLabel: { color: Colors.electricBlue, fontSize: 14, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 16, marginBottom: 8 },
  bodyText: { color: Colors.white, fontSize: 14, lineHeight: 21 },
  bulletText: { color: '#CBD5E1', fontSize: 14, lineHeight: 21, marginBottom: 4 },
  stepBox: { backgroundColor: Colors.navy, borderRadius: 10, padding: 14, borderWidth: 1, borderColor: '#364F73', marginBottom: 10 },
  stepTitle: { color: Colors.white, fontSize: 15, fontWeight: '700', marginBottom: 5 },
  primaryBtn: { backgroundColor: Colors.electricBlue, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 18 },
  primaryBtnText: { color: Colors.navy, fontSize: 15, fontWeight: '800' },
});
