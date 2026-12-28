import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Switch } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, ChevronRight } from 'lucide-react-native';
import { useOria } from '@/lib/store';
import { Colors, Fonts, Radii, Spacing } from '@/constants/theme';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const {
    user,
    locationLabel,
    mapAppearance,
    notificationsEnabled,
    setMapAppearance,
    setNotificationsEnabled,
    signOut,
  } = useOria();

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 14) }]}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={19} color={Colors.obsidian} strokeWidth={1.5} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 24) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.group}>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowTitle}>Oria Account</Text>
            <Text style={styles.rowValue}>{user?.email ?? 'Not signed in'}</Text>
          </View>
          <Pressable style={styles.row}>
            <Text style={styles.rowTitle}>Edit profile</Text>
            <ChevronRight size={17} color={Colors.secondary} strokeWidth={1.5} />
          </Pressable>
        </View>

        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <View style={styles.group}>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowTitle}>Location access</Text>
            <Text style={styles.rowValue}>While using</Text>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowTitle}>Default city</Text>
            <Text style={styles.rowValue}>{locationLabel}</Text>
          </View>
          <Pressable
            style={styles.row}
            onPress={() => setMapAppearance(mapAppearance === 'warm' ? 'minimal' : 'warm')}
          >
            <Text style={styles.rowTitle}>Map appearance</Text>
            <Text style={styles.rowValue}>
              {mapAppearance === 'warm' ? 'Warm Cream' : 'Minimal'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <Text style={styles.rowTitle}>Quiet updates</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#E5E2DA', true: '#111111' }}
              thumbColor="#FFFFFF"
              {...({ activeThumbColor: '#FFFFFF' } as any)}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>ABOUT</Text>
        <View style={styles.group}>
          <Pressable
            style={[styles.row, styles.rowBorder]}
            onPress={() => router.push('/privacy' as any)}
          >
            <Text style={styles.rowTitle}>Privacy & data</Text>
            <ChevronRight size={17} color={Colors.secondary} strokeWidth={1.5} />
          </Pressable>
          <Pressable
            style={[styles.row, styles.rowBorder]}
            onPress={() => router.push('/terms' as any)}
          >
            <Text style={styles.rowTitle}>Terms of Service</Text>
            <ChevronRight size={17} color={Colors.secondary} strokeWidth={1.5} />
          </Pressable>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowTitle}>OpenStreetMap attribution</Text>
            <Text style={styles.rowValue}>© OSM contributors</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowTitle}>Version</Text>
            <Text style={styles.rowValue}>1.0.0</Text>
          </View>
        </View>

        <Pressable
          style={styles.signOutBtn}
          onPress={() => {
            signOut();
            router.replace('/welcome');
          }}
        >
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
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
    paddingHorizontal: 20,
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
    fontSize: 26,
    color: Colors.obsidian,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  sectionLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.1,
    color: Colors.secondary,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 6,
  },
  group: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowTitle: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    color: Colors.obsidian,
  },
  rowValue: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.secondary,
  },
  signOutBtn: {
    marginTop: 28,
    height: 50,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 15,
    color: Colors.obsidian,
  },
});
