
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { colors, commonStyles, buttonStyles, gradients } from '../../styles/commonStyles';
import { useAppStore } from '../../store/useAppStore';
import { User } from '../../types';

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { user, setUser, setAuthenticated } = useAppStore();
  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.age?.toString() || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [state, setState] = useState(user?.state || '');
  const [district, setDistrict] = useState(user?.district || '');
  const [profileImage, setProfileImage] = useState(user?.avatarUrl || null);
  const [showAgePicker, setShowAgePicker] = useState(false);
  const [showStatePicker, setShowStatePicker] = useState(false);

  const ages = Array.from({ length: 83 }, (_, i) => i + 8); // Ages 8-90
  const genders = ['Male', 'Female', 'Other'];
  const states = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  const handleImagePicker = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to upload a photo');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
      console.log('Profile image selected:', result.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (!name.trim() || !age || !gender || !state) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const updatedUser: User = {
      id: user?.id || `user_${Date.now()}`,
      name: name.trim(),
      age: parseInt(age),
      gender: gender === 'Male' ? 'M' : gender === 'Female' ? 'F' : 'Other',
      state,
      district: district.trim() || state,
      avatarUrl: profileImage,
      isGuest: user?.isGuest || false,
      createdAt: user?.createdAt || new Date().toISOString(),
    };

    setUser(updatedUser);
    setAuthenticated(true);
    
    console.log('Profile setup complete:', updatedUser);
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={styles.title}>Complete Your Profile</Text>
          <Text style={styles.subtitle}>
            Help us personalize your fitness journey
          </Text>

          <TouchableOpacity style={styles.avatarContainer} onPress={handleImagePicker}>
            <View style={styles.avatar}>
              {profileImage ? (
                <Text style={styles.avatarText}>📷</Text>
              ) : (
                <Text style={styles.avatarText}>👤</Text>
              )}
            </View>
            <Text style={styles.avatarLabel}>Upload Photo</Text>
          </TouchableOpacity>

          <View style={styles.form}>
            <Text style={styles.label}>Name *</Text>
            <TextInput
              style={commonStyles.input}
              placeholder="Enter your full name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />

            <Text style={styles.label}>Age *</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowAgePicker(!showAgePicker)}
            >
              <Text style={styles.pickerButtonText}>
                {age ? `${age} years` : 'Select your age'}
              </Text>
              <Text style={styles.pickerArrow}>▼</Text>
            </TouchableOpacity>
            
            {showAgePicker && (
              <ScrollView style={styles.pickerDropdown} nestedScrollEnabled>
                {ages.map((ageValue) => (
                  <TouchableOpacity
                    key={ageValue}
                    style={styles.pickerItem}
                    onPress={() => {
                      setAge(ageValue.toString());
                      setShowAgePicker(false);
                    }}
                  >
                    <Text style={styles.pickerItemText}>{ageValue} years</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <Text style={styles.label}>Gender *</Text>
            <View style={styles.genderContainer}>
              {genders.map((genderOption) => (
                <TouchableOpacity
                  key={genderOption}
                  style={[
                    styles.genderButton,
                    gender === genderOption && styles.genderButtonActive
                  ]}
                  onPress={() => setGender(genderOption)}
                >
                  <Text style={[
                    styles.genderButtonText,
                    gender === genderOption && styles.genderButtonTextActive
                  ]}>
                    {genderOption}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>State *</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowStatePicker(!showStatePicker)}
            >
              <Text style={styles.pickerButtonText}>
                {state || 'Select your state'}
              </Text>
              <Text style={styles.pickerArrow}>▼</Text>
            </TouchableOpacity>
            
            {showStatePicker && (
              <ScrollView style={styles.pickerDropdown} nestedScrollEnabled>
                {states.map((stateValue) => (
                  <TouchableOpacity
                    key={stateValue}
                    style={styles.pickerItem}
                    onPress={() => {
                      setState(stateValue);
                      setShowStatePicker(false);
                    }}
                  >
                    <Text style={styles.pickerItemText}>{stateValue}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <Text style={styles.label}>District</Text>
            <TextInput
              style={commonStyles.input}
              placeholder="Enter your district (optional)"
              value={district}
              onChangeText={setDistrict}
              autoCapitalize="words"
            />

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
            >
              <LinearGradient
                colors={gradients.secondary}
                style={styles.gradientButton}
              >
                <Text style={buttonStyles.primaryText}>Save & Continue</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backText: {
    fontSize: 16,
    color: colors.secondary,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.backgroundAlt,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.secondary,
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 48,
  },
  avatarLabel: {
    fontSize: 16,
    color: colors.secondary,
    fontWeight: '600',
  },
  form: {
    gap: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  pickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 16,
  },
  pickerButtonText: {
    fontSize: 16,
    color: colors.text,
  },
  pickerArrow: {
    fontSize: 12,
    color: colors.textLight,
  },
  pickerDropdown: {
    maxHeight: 200,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.white,
    marginBottom: 16,
  },
  pickerItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.backgroundAlt,
  },
  pickerItemText: {
    fontSize: 16,
    color: colors.text,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
  },
  genderButtonActive: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondary,
  },
  genderButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  genderButtonTextActive: {
    color: colors.white,
  },
  saveButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 24,
  },
  gradientButton: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
