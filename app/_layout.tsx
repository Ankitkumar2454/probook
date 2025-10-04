import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';


export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack initialRouteName="splash">
          <Stack.Screen name="splash" options={{ animation: 'fade', headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          {/* <Stack.Screen name="index" options={{ title: 'Home' }} /> */}
          <Stack.Screen name="(pages)/login" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/verifyOtp" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/verifyMpin" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/dashboard" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/createContact" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/(details)/privateForm" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/(details)/clientForm" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/(details)/venderForm" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/(details)/EmployeeForm" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/(details)/customerForm" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/loginWithMPIN" options={{ headerShown: false }} />
          <Stack.Screen name="(pages)/viewDetails" options={{ headerShown: false }} />
         
        </Stack>
        <Toast position="top" autoHide />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
