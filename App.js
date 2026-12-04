import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { registerRootComponent } from "expo";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { Image, StatusBar, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import AbsensiScreen from "./src/screens/AbsensiScreen";
import GudangScreen from "./src/screens/GudangScreen";
import IzinScreen from "./src/screens/IzinScreen";
import LoginScreen from "./src/screens/LoginScreen";
import AkunScreen from "./src/screens/AkunScreen";
import BerandaScreen from "./src/screens/BerandaScreen";
import PersetujuanScreen from "./src/screens/PersetujuanScreen";
import { IzinContext, bisa } from "./src/hooks/useIzin";
import api from "./src/services/api";

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({
  duration: 400,
  fade: true,
});

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();


function ikonTab(nama) {
  return ({ color, focused }) => (
    <Ionicons name={focused ? nama : `${nama}-outline`} size={22} color={color} />
  );
}

function MainTabs({ onLogout, user, izin }) {
  const insets = useSafeAreaInsets();
  // Menu mengikuti hak akses yang sama dengan web (dikirim server lewat /me).
  const bisaGudang = bisa(izin, "gudang");
  const bisaSetujui = bisa(izin, "absensi.setujui");

  return (
    <IzinContext.Provider value={izin}>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: "#dc2626",
          tabBarInactiveTintColor: "#9ca3af",
          tabBarStyle: {
            backgroundColor: "white",
            borderTopWidth: 1,
            borderTopColor: "#f3f4f6",
            paddingBottom: 8 + insets.bottom,
            paddingTop: 8,
            height: 64 + insets.bottom,
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
          headerStyle: { backgroundColor: "#dc2626" },
          headerTintColor: "white",
          headerTitleStyle: { fontWeight: "800" },
        }}
      >
        <Tab.Screen name="Beranda" options={{ headerShown: false, tabBarIcon: ikonTab("home") }}>
          {(props) => <BerandaScreen {...props} user={user} />}
        </Tab.Screen>
        <Tab.Screen name="Absensi" component={AbsensiScreen} options={{ tabBarIcon: ikonTab("time") }} />
        <Tab.Screen name="Izin" component={IzinScreen} options={{ title: "Izin / Cuti", tabBarIcon: ikonTab("document-text") }} />
        {bisaSetujui && (
          <Tab.Screen name="Persetujuan" component={PersetujuanScreen} options={{ tabBarIcon: ikonTab("checkmark-done") }} />
        )}
        {bisaGudang && (
          <Tab.Screen name="Gudang" component={GudangScreen} options={{ tabBarIcon: ikonTab("cube") }} />
        )}
        <Tab.Screen name="Akun" options={{ tabBarIcon: ikonTab("person") }}>
          {() => <AkunScreen user={user} onLogout={onLogout} />}
        </Tab.Screen>
      </Tab.Navigator>
    </IzinContext.Provider>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [izin, setIzin] = useState([]);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    prepareApp();
  }, []);

  useEffect(() => {
    if (appReady) {
      SplashScreen.hideAsync();
    }
  }, [appReady]);

  const prepareApp = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const userStr = await AsyncStorage.getItem("user");
      if (token && userStr) {
        setUser(JSON.parse(userStr));
        setIsLoggedIn(true);
      }
      if (token && userStr) await segarkanAkun();
      await new Promise((resolve) => setTimeout(resolve, 800));
    } catch (err) {
      console.log("Error:", err);
    } finally {
      setAppReady(true);
    }
  };

  // Ambil profil + hak akses terbaru dari server (peran bisa berubah sejak login terakhir).
  const segarkanAkun = async () => {
    try {
      const r = await api("/me");
      if (r?.success) {
        setUser(r.user);
        setIzin(r.izin ?? []);
        await AsyncStorage.setItem("user", JSON.stringify(r.user));
      }
    } catch (err) {}
  };

  const handleLoginSuccess = async () => {
    try {
      const userStr = await AsyncStorage.getItem("user");
      if (userStr) setUser(JSON.parse(userStr));
    } catch (err) {}
    await segarkanAkun();
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
    setUser(null);
    setIzin([]);
    setIsLoggedIn(false);
  };

  if (!appReady) {
    return (
      <View style={{ flex: 1, backgroundColor: "#dc2626" }}>
        <StatusBar barStyle="light-content" backgroundColor="#dc2626" />
        <Image
          source={require("./assets/images/splash-icon.png")}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: "100%",
            height: "100%",
          }}
          resizeMode="cover"
        />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isLoggedIn ? (
            <Stack.Screen name="Main">
              {() => <MainTabs onLogout={handleLogout} user={user} izin={izin} />}
            </Stack.Screen>
          ) : (
            <Stack.Screen name="Login">
              {() => <LoginScreen onLoginSuccess={handleLoginSuccess} />}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

registerRootComponent(App);