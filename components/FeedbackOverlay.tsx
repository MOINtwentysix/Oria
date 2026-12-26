import React from 'react';
import { Modal, View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check } from 'lucide-react-native';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

interface FeedbackOverlayProps {
  visible: boolean;
  title: string;
  subtitle: string;
  buttonLabel?: string;
  onDone: () => void;
}

export function FeedbackOverlay({
  visible,
  title,
  subtitle,
  buttonLabel = 'Done',
  onDone,
}: FeedbackOverlayProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDone}>
      <View style={styles.root}>
        <View style={styles.card}>
          <LinearGradient
            colors={[Colors.sunriseStart, Colors.sunriseMid, Colors.background]}
            locations={[0, 0.35, 0.85]}
            style={styles.gradient}
          >
            <View style={styles.center}>
              <View style={styles.iconCircle}>
                <Check size={28} color={Colors.obsidian} strokeWidth={1.5} />
              </View>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>

            <View style={styles.footer}>
              <Pressable style={styles.button} onPress={onDone}>
                <Text style={styles.buttonText}>{buttonLabel}</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: Colors.background,
  },
  gradient: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xxl,
    paddingTop: 120,
    paddingBottom: 48,
  },
  center: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 40,
    color: Colors.obsidian,
    letterSpacing: -0.5,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.secondary,
    textAlign: 'center',
    maxWidth: 260,
  },
  footer: {
    width: '100%',
  },
  button: {
    backgroundColor: Colors.obsidian,
    borderRadius: Radii.pill,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 15,
    color: Colors.white,
  },
});
