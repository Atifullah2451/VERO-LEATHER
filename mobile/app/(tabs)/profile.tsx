import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { useFloatingTabBarOffset } from '../../src/components/FloatingTabBar';
import { useStore } from '../../src/context/StoreContext';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/theme';
import { formatCurrency, formatDate } from '../../src/utils/format';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, orders, wishlistIds, cartCount, addresses, logout } = useStore();
  const tabBarOffset = useFloatingTabBarOffset();

  const displayName = profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Client';
  const avatarUri = profile?.photoURL || user?.photoURL;
  const initials = displayName.slice(0, 2).toUpperCase();
  const recentOrders = orders.slice(0, 2);
  const address = addresses.find((item) => item.isDefault) || addresses[0];

  const openProfile = () => {
    if (user) router.push('/profile/edit');
    else router.push('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <Pressable
          onPress={openProfile}
          style={({ pressed }) => [styles.settingsButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={user ? 'Edit profile settings' : 'Sign in to your account'}
        >
          <Ionicons name={user ? 'settings-outline' : 'person-outline'} size={20} color={Colors.darkEspresso} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: tabBarOffset }]}
      >
        {!user ? (
          <>
            <View style={styles.profileCard}>
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person-outline" size={27} color={Colors.onSurfaceVariant} />
              </View>
              <View style={styles.identity}>
                <Text style={styles.name}>Your VERO Account</Text>
                <Text style={styles.email}>Sign in to sync your orders and saved pieces.</Text>
                <View style={styles.memberPill}><Text style={styles.memberText}>Atelier Member</Text></View>
              </View>
            </View>
            <Button title="Sign In" onPress={() => router.push('/(auth)/login')} />
            <Button title="Create Account" variant="outline" onPress={() => router.push('/(auth)/signup')} />
            <Text style={styles.sectionLabel}>Client Care</Text>
            <View style={styles.detailsCard}>
              <MenuRow icon="help-circle-outline" title="Help & Support" subtitle="FAQs & Contact" onPress={() => router.push('/support')} />
              <MenuDivider />
              <MenuRow icon="shield-checkmark-outline" title="Privacy Policy" subtitle="Data & Security" onPress={() => router.push('/privacy')} />
            </View>
          </>
        ) : (
          <>
            <View style={styles.profileCard}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}><Text style={styles.avatarInitials}>{initials}</Text></View>
              )}
              <View style={styles.identity}>
                <Text style={styles.name} numberOfLines={1}>{displayName}</Text>
                <Text style={styles.email} numberOfLines={1}>{user.email || 'VERO LEATHER client'}</Text>
                <View style={styles.memberPill}><Text style={styles.memberText}>Atelier Member</Text></View>
              </View>
            </View>

            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>Recent Orders</Text>
                {orders.length > 0 ? (
                  <Pressable onPress={() => router.push('/orders')} hitSlop={8}>
                    <Text style={styles.sectionAction}>View all</Text>
                  </Pressable>
                ) : null}
              </View>
              {recentOrders.length > 0 ? (
                <View style={styles.detailsCard}>
                  {recentOrders.map((order, index) => {
                    const statusColor = order.status === 'Delivered' ? Colors.oliveTintText : Colors.cognacText;
                    const statusBackground = order.status === 'Delivered' ? Colors.oliveTint : Colors.cognacTint;
                    return (
                      <React.Fragment key={order.id}>
                        {index > 0 ? <MenuDivider /> : null}
                        <Pressable
                          onPress={() => router.push(`/orders/${order.id}`)}
                          style={({ pressed }) => [styles.orderRow, pressed && styles.pressed]}
                          accessibilityRole="button"
                          accessibilityLabel={`View order ${order.orderNumber}`}
                        >
                          <View style={styles.orderCopy}>
                            <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                            <Text style={styles.orderMeta} numberOfLines={1}>
                              {order.items[0]?.productName || 'Leather goods'} · {formatCurrency(order.total)}
                            </Text>
                            <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
                          </View>
                          <View style={[styles.statusPill, { backgroundColor: statusBackground }]}>
                            <Text style={[styles.statusText, { color: statusColor }]}>{order.status}</Text>
                          </View>
                        </Pressable>
                      </React.Fragment>
                    );
                  })}
                </View>
              ) : (
                <Pressable onPress={() => router.push('/(tabs)/categories')} style={styles.noOrdersCard}>
                  <Text style={styles.noOrdersText}>Your order history will appear here.</Text>
                  <Ionicons name="arrow-forward" size={16} color={Colors.cognacText} />
                </Pressable>
              )}
            </View>

            <View style={styles.detailsCard}>
              <MenuRow
                icon="location-outline"
                title="Addresses"
                subtitle={address ? `${address.street}, ${address.city}` : 'Manage delivery addresses'}
                onPress={() => router.push('/profile/addresses')}
              />
              <MenuDivider />
              <MenuRow icon="heart-outline" title="Wishlist" subtitle={`${wishlistIds.length} saved pieces`} onPress={() => router.push('/(tabs)/wishlist')} />
              <MenuDivider />
              <MenuRow icon="bag-outline" title="Shopping Bag" subtitle={`${cartCount} items`} onPress={() => router.push('/(tabs)/cart')} />
              <MenuDivider />
              <MenuRow icon="person-outline" title="Account Details" subtitle="Name, phone, and photo" onPress={() => router.push('/profile/edit')} />
            </View>

            <View style={styles.detailsCard}>
              <MenuRow icon="help-circle-outline" title="Help & Support" subtitle="FAQs & Contact" onPress={() => router.push('/support')} />
              <MenuDivider />
              <MenuRow icon="shield-checkmark-outline" title="Privacy Policy" subtitle="Data & Security" onPress={() => router.push('/privacy')} />
            </View>

            <Button
              title="Sign Out"
              variant="outline"
              onPress={async () => {
                await logout();
                router.replace('/(tabs)');
              }}
              style={styles.signOutButton}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function MenuRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
    >
      <Ionicons name={icon} size={20} color={Colors.cognacText} />
      <View style={styles.menuCopy}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle} numberOfLines={1}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={17} color={Colors.onSurfaceVariant} />
    </Pressable>
  );
}

function MenuDivider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
  },
  header: {
    minHeight: 58,
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '600',
    letterSpacing: -0.3,
    color: Colors.darkEspresso,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(210, 196, 190, 0.6)',
    backgroundColor: Colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.xs,
    gap: Spacing.lg,
  },
  profileCard: {
    minHeight: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
    ...Shadows.card,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceLow,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: Colors.darkEspresso,
  },
  identity: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  name: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  email: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.onSurfaceVariant,
  },
  memberPill: {
    alignSelf: 'flex-start',
    marginTop: 2,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.oliveTint,
  },
  memberText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    lineHeight: 15,
    color: Colors.oliveTintText,
  },
  sectionBlock: {
    gap: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
  },
  sectionAction: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.cognacText,
  },
  detailsCard: {
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
    ...Shadows.card,
  },
  orderRow: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  orderCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  orderNumber: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  orderMeta: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.onSurfaceVariant,
  },
  orderDate: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    lineHeight: 15,
    color: Colors.textMuted,
  },
  statusPill: {
    maxWidth: 104,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  statusText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '500',
  },
  noOrdersCard: {
    minHeight: 58,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceCard,
  },
  noOrdersText: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  menuRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  menuCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  menuTitle: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
    color: Colors.darkEspresso,
  },
  menuSubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.onSurfaceVariant,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(210, 196, 190, 0.65)',
  },
  signOutButton: {
    marginTop: Spacing.xs,
  },
  pressed: {
    opacity: 0.72,
  },
});
