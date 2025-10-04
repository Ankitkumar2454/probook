import api from "@/api/axiosInstance";
import ENDPOINTS from "@/api/endPoints";
import CountryPickerModal from "@/components/contryPickerModal";
import CustomAlert from "@/components/customModal";
import { Colors } from "@/constants/theme";
import { Storage } from "@/hooks/useLocalAsyncStorage";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";

type CountryType = {
    name: string;
    callingCode: string;
    flag: string;
};

export default function LoginWithMPIN() {
    const [mpin, setMpin] = useState("");
    const [showMpin, setShowMpin] = useState(false); // toggle visibility
    const [user, setUser] = useState<any>(null);
    const [alertVisible, setAlertVisible] = useState(false);
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [countryModalVisible, setCountryModalVisible] = useState(false);
    const [newNumber, setNewNumber] = useState('');
    const [selectedCountry, setSelectedCountry] = useState<CountryType>({
        name: "India",
        callingCode: "91",
        flag: "https://flagcdn.com/w320/in.png",
    });


    const validateMPIN = async () => {
        try {
            setIsLoading(true);

            if (mpin.length !== 6 || !/^\d{6}$/.test(mpin)) {
                Alert.alert("MPIN must be exactly 6 digits.");
                return false;
            }

            const payload = {
                phoneNumber: `+${selectedCountry?.callingCode}${newNumber}`,
                mpin,
            };

            const response = await api.post(ENDPOINTS.auth.verify_mpin, payload);

            if (response?.data?.success) {
                const userData = response.data.data;

                await Storage.set("user-data", userData);

                const data = (await Storage.get("loggedInUser")) || [];
                await Storage.set("loggedInUser", [...data, payload?.phoneNumber]);

                Toast.show({
                    type: "success",
                    text1: "MPIN verified successfully!",
                    autoHide: true,
                    visibilityTime: 800,
                });

                setTimeout(() => {
                    router.replace("/(pages)/dashboard");
                }, 1000);
            } else {
                Alert.alert("Invalid MPIN");
            }
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Wrong MPIN, Please try again!",
            });
            return false;
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
                <View style={styles.container}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Ionicons name="briefcase" size={40} color="#fff" />
                        <Text style={styles.title}>Verify Your MPIN</Text>
                        <Text style={styles.subtitle}>Enter MPIN Assigned to your Phone number</Text>
                    </View>

                    <View style={styles.box}>
                        <Text style={styles.label}>Enter Phone Number</Text>
                        <View>
                            <View style={styles.phoneRow}>
                                <TouchableOpacity
                                    style={styles.countryPicker}
                                    onPress={() => setCountryModalVisible(true)}
                                >
                                    <Image source={{ uri: selectedCountry.flag }} style={styles.flag} />
                                    <Text style={styles.code}>+{selectedCountry.callingCode}</Text>
                                    <Ionicons name="chevron-down" size={20} color="#888" />
                                </TouchableOpacity>
                                <TextInput
                                    style={styles.phoneInput}
                                    placeholder="Enter phone number"
                                    placeholderTextColor="#aaa"
                                    keyboardType="phone-pad"
                                    value={newNumber}
                                    onChangeText={setNewNumber}
                                />
                            </View>
                        </View>
                        <Text style={styles.label}>Enter MPIN</Text>
                        <View style={styles.inputWrapper}>
                            <TextInput
                                style={styles.input}
                                secureTextEntry={!showMpin} // hide when showMpin is false
                                placeholder="******"
                                value={mpin}
                                keyboardType="numeric" // only numbers
                                maxLength={6} // limit to 6 digits
                                onChangeText={(text) => setMpin(text.replace(/[^0-9]/g, ""))} // only numbers
                            />
                            <TouchableOpacity onPress={() => setShowMpin(!showMpin)}>
                                <Ionicons
                                    name={showMpin ? "eye-outline" : "eye-off-outline"}
                                    size={20}
                                    color="#718093"
                                />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity style={styles.secondaryButton} onPress={validateMPIN}>
                            {isLoading ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text style={styles.secondaryText}>Verify MPIN</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.goBackContainer}>
                            <TouchableOpacity onPress={() => router.replace("/(pages)/login")}>
                                <Text style={styles.goBack}>Go Back</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <Text style={styles.bottomText}>Only for Admin and Employee</Text>
                </View>

                <CustomAlert
                    visible={alertVisible}
                    title="Delete MPIN?"
                    message="Are you sure you want to delete this MPIN? This action cannot be undone."
                    onClose={() => setAlertVisible(false)}
                    onConfirm={() => {
                        setAlertVisible(false);
                        console.log("MPIN deleted");
                    }}
                />
            </ScrollView>
            <CountryPickerModal
                visible={countryModalVisible}
                onClose={() => setCountryModalVisible(false)}
                onSelect={(country: any) => setSelectedCountry(country)}
            />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    scrollContainer: { flexGrow: 1, backgroundColor: "#f5f6fa", justifyContent: "center" },
    container: { flex: 1, backgroundColor: "#f5f6fa" },
    header: {
        backgroundColor: Colors.light.primaryColor,
        paddingVertical: 80,
        alignItems: "center",
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    title: { fontSize: 20, fontWeight: "700", color: "#fff", marginTop: 10 },
    subtitle: { fontSize: 13, color: "#dcdde1", marginTop: 4, textAlign: "center" },
    box: {
        backgroundColor: "#fff",
        margin: 20,
        padding: 20,
        borderRadius: 15,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    label: { fontSize: 14, fontWeight: "500", color: "#636e72", marginVertical: 8 },
    goBackContainer: { flexDirection: "row", justifyContent: "flex-end", padding: 16 },
    goBack: { fontSize: 14, fontWeight: "500", color: Colors.light.primaryColor, marginVertical: 8 },
    primaryButton: {
        backgroundColor: Colors.light.primaryColor,
        borderRadius: 10,
        alignItems: "center",
        paddingVertical: 12,
        marginVertical: 15,
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#dcdde1",
        borderRadius: 10,
        backgroundColor: "#f1f2f6",
        paddingHorizontal: 12,
        marginBottom: 12,
    },
    input: { flex: 1, height: 45 },
    secondaryButton: {
        backgroundColor: "#dff9fb",
        borderRadius: 10,
        alignItems: "center",
        paddingVertical: 12,
        marginTop: 10,
    },
    secondaryText: { color: Colors.light.primaryColor, fontSize: 16, fontWeight: "600" },
    bottomText: {
        textAlign: "center",
        color: "#636e72",
        fontSize: 12,
        marginTop: 20,
        marginBottom: 30,
    },
    countryPicker: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ddd",
        padding: 10,
        borderRadius: 8,
    },
    flag: {
        width: 32,
        height: 20,
        marginRight: 5,
    },
    code: {
        fontSize: 16,
        marginRight: 5,
    },
    phoneRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10
    },

    phoneInput: {
        flex: 1,
        backgroundColor: "white",
        padding: 10,
        borderRadius: 8,
        fontSize: 16,
        borderColor: "#ddd",
        borderWidth: 1,
    },
});
