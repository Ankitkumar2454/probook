import api from "@/api/axiosInstance";
import ENDPOINTS from "@/api/endPoints";
import { Colors } from "@/constants/theme";
import { Storage } from "@/hooks/useLocalAsyncStorage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Toast from "react-native-toast-message";

export default function OtpMpinScreen() {
    const router = useRouter();

    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [mpin, setMpin] = useState("");
    const [confirmMpin, setConfirmMpin] = useState("");
    const [isOtpValid, setIsOtpValid] = useState(false);
    const [MpinToken, setMpinToken] = useState("");
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const [showMpin, setShowMpin] = useState(false);
    const [showConfirmMpin, setShowConfirmMpin] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);

    const otpInputsRef = useRef<TextInput[]>([]);

    const handleOtpChange = (text: string, index: number) => {
        let newOtp = [...otp];
        newOtp[index] = text.replace(/[^0-9]/g, ""); // only numbers
        setOtp(newOtp);

        // Auto focus next or previous
        if (text && index < otp.length - 1) {
            otpInputsRef.current[index + 1].focus();
        }
        if (!text && index > 0) {
            otpInputsRef.current[index - 1].focus();
        }

        const isFull = newOtp.every((d) => d.length === 1);
        setIsOtpValid(isFull);
    };

    const handleVerifyOtp = async () => {
        if (otpVerified) return; // disable if already verified
        try {
            const otpValue = otp.join("");
            setLoading(true);
            const payload = { otp: otpValue, phoneNumber: user?.phoneNumber?.replace(" ", "") };
            console.log("Verifying OTP with payload:", payload);
            const response = await api.post(ENDPOINTS.auth.verify_otp, payload);
            console.log("OTP verify request response:", response?.data);

            if (response?.data?.success) {
                Toast.show({
                    type: "success",
                    text1: "OTP Verified!",
                    visibilityTime: 1500,
                });
                setOtpVerified(true); // mark OTP as verified
                setIsOtpValid(true);
                const token = response?.data?.data?.tempToken;
                setMpinToken(token);
                console.log("Received token:", token);
            } else {
                Toast.show({
                    type: "info",
                    text1: "Wrong OTP! Please try again.",
                    visibilityTime: 1500,
                });
            }
        } catch (error) {
            console.error(error);
            Toast.show({
                type: "error",
                text1: "Invalid OTP, Please try again!",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveMpin = async () => {

        if (mpin.length !== 6 || confirmMpin.length !== 6) {
            Alert.alert("MPIN must be exactly 6 digits.");
            return;
        }
        if (mpin !== confirmMpin) {
            Alert.alert("MPIN and Confirm MPIN do not match.");
            return;
        }

        try {
            setLoading(true);
            const payload = { mpin, tempToken: MpinToken };
            const response = await api.post(ENDPOINTS.auth.set_mpin, payload);

            if (response?.data?.success) {
                await Storage.set("user-data", response.data.data);
                Toast.show({
                    type: "success",
                    text1: "MPIN set successfully!",
                    visibilityTime: 1500,
                });
                Storage.set("otp-details", {
                    "selectedUser": {
                        number: user?.phoneNumber,
                    }, isOtpSent: false, time: new Date().getTime()
                });
                setTimeout(() => {
                    router.replace("/(pages)/verifyMpin");
                }, 1500);
            } else {
                Alert.alert(response?.data?.message || "Failed to set MPIN.");
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Error setting MPIN. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleIntialSetup = () => {
        Storage.get("otp-details").then((data) => {
            if (data) {
                const details = data as { phoneNumber: string; isSent: boolean; time: number };
                setUser(details);
            } else {
                console.error("No OTP details found in storage.");
            }
        });
    };

    useEffect(() => {
        handleIntialSetup();
    }, []);

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Ionicons name="briefcase" size={40} color="#fff" />
                        <Text style={styles.title}>Verify OTP and Generate MPIN</Text>
                        <Text style={styles.subtitle}>
                            Enter OTP sent to your assigned phone number
                        </Text>
                    </View>

                    <View style={styles.box}>
                        <View style={styles.otpRow}>
                            <Text style={styles.label}>Enter OTP</Text>
                        </View>

                        <View style={styles.otpContainer}>
                            {otp.map((digit, index) => (
                                <TextInput
                                    key={index}
                                    ref={(ref) => { otpInputsRef.current[index] = ref!; }}
                                    style={styles.otpInput}
                                    maxLength={1}
                                    keyboardType="numeric"
                                    value={digit}
                                    onChangeText={(text) => handleOtpChange(text, index)}
                                />
                            ))}
                        </View>

                        <TouchableOpacity
                            style={[styles.primaryButton, otpVerified && { opacity: 0.5 }]}
                            onPress={handleVerifyOtp}
                            disabled={otpVerified}
                        >
                            {loading ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>Verify OTP</Text>
                            )}
                        </TouchableOpacity>

                        <Text style={styles.label}>Enter MPIN</Text>
                        <View style={styles.inputWrapper}>
                            <TextInput
                                style={styles.input}
                                secureTextEntry={!showMpin}
                                placeholder="******"
                                value={mpin}
                                editable={isOtpValid}
                                keyboardType="numeric"
                                maxLength={6}
                                onChangeText={(text) => setMpin(text.replace(/[^0-9]/g, ""))}
                            />
                            <TouchableOpacity onPress={() => setShowMpin(!showMpin)}>
                                <Ionicons
                                    name={showMpin ? "eye-outline" : "eye-off-outline"}
                                    size={20}
                                    color={isOtpValid ? "#718093" : "#ccc"}
                                />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.label}>Confirm MPIN</Text>
                        <View style={styles.inputWrapper}>
                            <TextInput
                                style={styles.input}
                                secureTextEntry={!showConfirmMpin}
                                placeholder="******"
                                value={confirmMpin}
                                editable={isOtpValid}
                                keyboardType="numeric"
                                maxLength={6}
                                onChangeText={(text) => setConfirmMpin(text.replace(/[^0-9]/g, ""))}
                            />
                            <TouchableOpacity onPress={() => setShowConfirmMpin(!showConfirmMpin)}>
                                <Ionicons
                                    name={showConfirmMpin ? "eye-outline" : "eye-off-outline"}
                                    size={20}
                                    color={isOtpValid ? "#718093" : "#ccc"}
                                />
                            </TouchableOpacity>
                        </View>

      
                        <TouchableOpacity style={styles.secondaryButton} onPress={handleSaveMpin}>
                            {loading && isOtpValid ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text style={styles.secondaryText}>Save MPIN</Text>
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
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    scrollContainer: { flexGrow: 1, backgroundColor: "#f5f6fa", justifyContent: "center" },
    container: { flex: 1, backgroundColor: "#f5f6fa" },
    header: { backgroundColor: Colors.light.primaryColor, paddingVertical: 80, alignItems: "center", borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
    title: { fontSize: 20, fontWeight: "700", color: "#fff", marginTop: 10 },
    subtitle: { fontSize: 13, color: "#dcdde1", marginTop: 4, textAlign: "center" },
    box: { backgroundColor: "#fff", margin: 20, padding: 20, borderRadius: 15, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
    otpRow: { flexDirection: "row", justifyContent: "space-between" },
    label: { fontSize: 14, fontWeight: "500", color: "#636e72", marginVertical: 8 },
    otpContainer: { flexDirection: "row", justifyContent: "space-between", marginVertical: 12 },
    otpInput: { width: 45, height: 50, borderWidth: 1, borderColor: "#dcdde1", borderRadius: 10, textAlign: "center", fontSize: 18, backgroundColor: "#f1f2f6" },
    goBackContainer: { flexDirection: "row", justifyContent: "flex-end", padding: 16 },
    goBack: { fontSize: 14, fontWeight: "500", color: Colors.light.primaryColor, marginVertical: 8 },
    primaryButton: { backgroundColor: Colors.light.primaryColor, borderRadius: 10, alignItems: "center", paddingVertical: 12, marginVertical: 15 },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
    inputWrapper: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#dcdde1", borderRadius: 10, backgroundColor: "#f1f2f6", paddingHorizontal: 12, marginBottom: 12 },
    input: { flex: 1, height: 45 },
    secondaryButton: { backgroundColor: "#dff9fb", borderRadius: 10, alignItems: "center", paddingVertical: 12, marginTop: 10 },
    secondaryText: { color: Colors.light.primaryColor, fontSize: 16, fontWeight: "600" },
    bottomText: { textAlign: "center", marginTop: 15, fontSize: 12, color: "#636e72" },
});
