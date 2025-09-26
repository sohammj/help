
// This file is deprecated - use app/(tabs)/home.tsx instead
import { Redirect } from 'expo-router';

export default function HomeRedirect() {
  return <Redirect href="/(tabs)/home" />;
}