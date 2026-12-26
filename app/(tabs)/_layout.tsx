import React from 'react';
import { Tabs, Redirect, router } from 'expo-router';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compass, Bookmark, User } from 'lucide-react-native';
import { useOria } from '@/lib/store';
import { Colors, Fonts, Radii, Shadows } from '@/constants/theme';

function FloatingTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 16);

  return (
    <View style={[styles.tabBarOuter, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View style={styles.pillBar}>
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
              style={[styles.tabItem, isFocused && styles.tabItemActive]}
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
  const { isAuthenticated } = useOria();

  if (!isAuthenticated) {
    return <Redirect href="/welcome" />;
  }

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
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: Radii.pill,
  },
  tabItemActive: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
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
