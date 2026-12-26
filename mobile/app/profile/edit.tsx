import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useStore } from '../../src/context/StoreContext';
import { getFriendlyErrorMessage } from '../../src/firebase/config';
import { Colors, Fonts, Spacing } from '../../src/theme';
import { sanitizeText } from '../../src/utils/validation';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, profile, updateProfileInfo } = useStore();
  const [displayName, setDisplayName] = useState(profile?.displayName || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [localAvatarUri, setLocalAvatarUri] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Required', 'Allow photo library access to choose a profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setLocalAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (sanitizeText(displayName, 80).length < 2) {
      Alert.alert('Validation', 'Display name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      await updateProfileInfo({ displayName, phone, localAvatarUri });
      Alert.alert('Updated', 'Your profile changes have been saved.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (e) {
      Alert.alert('Error', getFriendlyErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const previewUri = localAvatarUri || profile?.photoURL || user?.photoURL;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Edit Profile" uppercase />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Pressable onPress={pickAvatar} style={styles.avatarWrap}>
            {previewUri ? (
              <Image source={{ uri: previewUri }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{(displayName || 'VL').slice(0, 2).toUpperCase()}</Text>
              </View>
            )}
            <Text style={styles.changePhoto}>CHANGE PHOTO</Text>
          </Pressable>

          <Text style={styles.label}>DISPLAY NAME</Text>
          <TextInput value={displayName} onChangeText={setDisplayName} style={styles.input} placeholder="Full Name" placeholderTextColor={Colors.textMuted} />

          <Text style={styles.label}>EMAIL ADDRESS (READ-ONLY)</Text>
          <TextInput value={user?.email || ''} editable={false} style={[styles.input, { opacity: 0.55 }]} />

          <Text style={styles.label}>PHONE NUMBER</Text>
          <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.input} placeholder="+1 555 000 0000" placeholderTextColor={Colors.textMuted} />

          <Button title="Save Changes" onPress={handleSave} loading={saving} style={{ marginTop: 28 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.ivory },
  body: { padding: Spacing.xxl },
  avatarWrap: { alignItems: 'center', marginBottom: 28 },
  avatar: { width: 88, height: 88, backgroundColor: Colors.surfaceMuted },
  avatarPlaceholder: { width: 88, height: 88, backgroundColor: Colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: Fonts.serif, color: Colors.white, fontSize: 28 },
  changePhoto: { fontFamily: Fonts.sansMedium, fontSize: 10.5, letterSpacing: 1.3, color: Colors.cognac, marginTop: 12 },
  label: { fontFamily: Fonts.sansMedium, fontSize: 10, letterSpacing: 1.2, color: Colors.textSecondary, marginTop: 18, marginBottom: 6 },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.stone,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    fontFamily: Fonts.sans,
    fontSize: 14.5,
    color: Colors.text,
  },
});
