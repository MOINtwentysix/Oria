import React, { useEffect, useRef, useState } from 'react';
import { Tabs, Redirect, router } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { View, Text, Pressable, StyleSheet, Platform, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compass, Bookmark, User } from 'lucide-react-native';
import { useOria } from '@/lib/store';
import { Colors, Fonts, Radii, Shadows } from '@/constants/theme';

function FloatingTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 16);
  const [barWidth, setBarWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const count = state.routes.length || 3;
  const padding = 5;
  const tabWidth = barWidth > 0 ? (barWidth - padding * 2) / count : 0;

  useEffect(() => {
    if (tabWidth <= 0) return;
    Animated.spring(translateX, {
      toValue: state.index * tabWidth,
      stiffness: 320,
      damping: 28,
      mass: 0.9,
      useNativeDriver: true,
    }).start();
  }, [state.index, tabWidth, translateX]);

  return (
    <View style={[styles.tabBarOuter, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View
        style={styles.pillBar}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
      >
        {tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activeIndicator,
              {
                width: tabWidth,
                transform: [{ translateX }],
              },
            ]}
          />
        )}
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const label =
            route.name === 'index' ? 'Explore' : route.name === 'saved' ? 'Saved' : 'Profile';

          const onPress = () => {
            if (isFocused) return;
            if (navigation?.emit) {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!event.defaultPrevented && navigation?.navigate) {
                navigation.navigate(route.name);
              }
              return;
            }
            const targetPath =
              route.name === 'index' ? '/(tabs)' : route.name === 'saved' ? '/(tabs)/saved' : '/(tabs)/profile';
            router.navigate(targetPath as any);
          };

          const Icon =
            route.name === 'index' ? Compass : route.name === 'saved' ? Bookmark : User;

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tabItem}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={label}
            >
              <Icon
                size={18}
                color={isFocused ? Colors.obsidian : Colors.secondary}
                strokeWidth={isFocused ? 1.8 : 1.4}
              />
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { isAuthenticated, isAuthLoaded } = useOria();

  if (!isAuthLoaded) {
    return <View style={{ flex: 1, backgroundColor: Colors.background }} />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/welcome" />;
  }

  // Use 100% native iOS (UITabBar / Liquid Glass) & Android (Material 3) tabs
  if (Platform.OS !== 'web') {
    return (
      <NativeTabs
        tintColor={Colors.obsidian}
        backgroundColor={Colors.background}
        blurEffect="systemMaterialLight"
      >
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: 'safari', selected: 'safari.fill' }}
            md="explore"
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="saved">
          <NativeTabs.Trigger.Label>Saved</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: 'bookmark', selected: 'bookmark.fill' }}
            md="bookmark"
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="profile">
          <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: 'person', selected: 'person.fill' }}
            md="person"
          />
        </NativeTabs.Trigger>
      </NativeTabs>
    );
  }

  // Web PWA keeps the animated floating glassmorphic pill tab bar
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: 'Explore' }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarOuter: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  pillBar: {
    flexDirection: 'row',
    backgroundColor: Colors.glassBg,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 5,
    width: '100%',
    maxWidth: 320,
    justifyContent: 'space-between',
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' } as any)
      : {}),
    ...Shadows.medium,
  },
  activeIndicator: {
    position: 'absolute',
    top: 5,
    left: 5,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: Radii.pill,
    zIndex: 1,
  },
  tabLabel: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.secondary,
  },
  tabLabelActive: {
    fontFamily: Fonts.sansMedium,
    color: Colors.obsidian,
  },
});
