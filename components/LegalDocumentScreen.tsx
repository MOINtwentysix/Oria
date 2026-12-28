import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import type { LegalDocument } from '@/constants/legal';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

interface LegalDocumentScreenProps {
  doc: LegalDocument;
}

export function LegalDocumentScreen({ doc }: LegalDocumentScreenProps) {
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/welcome');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 14) }]}>
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={handleBack}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={19} color={Colors.obsidian} strokeWidth={1.5} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {doc.title}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.metaCard}>
          <Text style={styles.metaLabel}>{doc.subtitle.toUpperCase()}</Text>
          <Text style={styles.metaTitle}>{doc.title}</Text>
          <Text style={styles.metaDate}>Last updated: {doc.lastUpdated}</Text>
          {doc.intro.map((paragraph, idx) => (
            <Text key={idx} style={styles.bodyText}>
              {paragraph}
            </Text>
          ))}
        </View>

        {doc.sections.map((section) => (
          <View key={section.heading} style={styles.section}>
            <Text style={styles.sectionHeading}>{section.heading}</Text>
            {section.paragraphs?.map((paragraph, idx) => (
              <Text key={`p-${idx}`} style={styles.bodyText}>
                {paragraph}
              </Text>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <View style={styles.bulletList}>
                {section.bullets.map((item, idx) => (
                  <View key={`b-${idx}`} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>
            )}
            {section.footerParagraphs?.map((paragraph, idx) => (
              <Text key={`fp-${idx}`} style={styles.bodyText}>
                {paragraph}
              </Text>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    color: Colors.obsidian,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: Spacing.sm,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    gap: 14,
  },
  metaCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: 10,
  },
  metaLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.1,
    color: Colors.secondary,
  },
  metaTitle: {
    fontFamily: Fonts.serif,
    fontSize: 32,
    lineHeight: 38,
    color: Colors.obsidian,
    letterSpacing: -0.4,
  },
  metaDate: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.tertiary,
    marginBottom: Spacing.xs,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: 10,
  },
  sectionHeading: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    color: Colors.obsidian,
  },
  bodyText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.secondary,
  },
  bulletList: {
    gap: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.obsidian,
  },
  bulletText: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.secondary,
  },
});
