// app/(pages)/login.tsx
import api from "@/api/axiosInstance";
import ENDPOINTS from "@/api/endPoints";
import CountryPickerModal from "@/components/contryPickerModal";
import { Colors } from "@/constants/theme";
import { Storage } from "@/hooks/useLocalAsyncStorage";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert, Dimensions, KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { FlatList } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";

type CountryType = {
    name: string;
    callingCode: string;
    flag: string;
};

export default function LoginScreen() {
    const router = useRouter();

    const [selected, setSelected] = useState(null);
    const [showInput, setShowInput] = useState(false);
    const [newNumber, setNewNumber] = useState('');
    const [countryModalVisible, setCountryModalVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<any>([]);

    const { height: SCREEN_HEIGHT } = Dimensions.get("window");
    const [selectedCountry, setSelectedCountry] = useState<CountryType>({
        name: "India",
        callingCode: "91",
        flag: "https://flagcdn.com/w320/in.png",
    });

    const handleSelect = (item: any) => {
        setSelected(item.id);
        setShowInput(false);
    };

    const handleLoginWithNew = () => {
        setShowInput(true);
        setSelected(null);
    };

    const handleUserValidation = async (type: string) => {
        try {
            setLoading(true);
            if (type === "mpin" && selected === null) {
                Alert.alert("Error", "Please select a number.");
                return;
            }

            if (type === "otp" && !newNumber) {
                Alert.alert("Error", "Please enter a phone number.");
                return;
            }

            if (type === "mpin") {
                const selectedUser = users.find((user: any) => user.id === selected);
                if (selectedUser) {
                    console.log("Continuing with MPIN for:", selectedUser.number);
                }
                Storage.set("otp-details", { selectedUser, isOtpSent: false, time: new Date().getTime() });
                router.replace("/(pages)/verifyMpin");
                return;
            }

            const payload = {
                phoneNumber: `+${selectedCountry?.callingCode}${newNumber.replace(/\s+/g, '')}`
            }

            const response = await api.post(ENDPOINTS.auth.send_otp, payload);
            if (response?.data?.success === true) {
                Toast.show({
                    type: "success",
                    text1: "OTP sent successfully!",
                    visibilityTime: 1500,
                    autoHide: true,
                })
                const optDetails = {
                    phoneNumber: payload.phoneNumber,
                    isSent: true,
                    time: new Date().getTime()
                }
                Storage.set("otp-details", optDetails);
                setTimeout(() => {
                    router.replace("/(pages)/verifyOtp");
                }, 1600)
            }
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Number Does Not exits Please Contact Admin!",
                visibilityTime: 3000,
                autoHide: true,
            })
        } finally {
            setLoading(false);
        }
    };

    const renderUser = ({ item }: any) => (
        <TouchableOpacity
            style={[styles.card, selected === item.id && styles.cardSelected]}
            onPress={() => handleSelect(item)}
        >
            <Ionicons name="person-circle" size={32} color={Colors.light.primaryColor} />
            <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.number}>{item.number}</Text>
                <Text style={styles.role}>{item.role}</Text>
            </View>
            <View style={styles.radioOuter}>
                {selected === item.id && <View style={styles.radioInner} />}
            </View>
        </TouchableOpacity>
    );

    const handleIntialSetup = () => {
        Storage.get("loggedInUser").then((res) => {
            console.log("Logged in users from storage:", res);

            if (res && res.length > 0) {
                const uniqueNumbers = Array.from(new Set(res));

                const formattedUsers = uniqueNumbers.map((number: any, index: number) => ({
                    id: (index + 1).toString(),
                    number: number,
                    role: index === 1 ? "Admin" : "Employee",
                }));

                setUsers(formattedUsers);
            } else {
                setUsers([
                    { id: "1", number: "+91 9090909090", role: "Admin" },
                    { id: "2", number: "+91 7992476139", role: "Employee" },
                ]);
            }
        });
    };

    const handleAlreadyHaveMPIN = () => {
        router.replace("/(pages)/loginWithMPIN")
    }

    useEffect(() => {
        handleIntialSetup();
    }, [])

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
            >
                <View style={[styles.innerContainer, { minHeight: SCREEN_HEIGHT }]}>

                    <View style={styles.header}>
                        <Ionicons name="briefcase" size={40} color="#fff" />
                        <Text style={styles.title}>Welcome Back</Text>
                        <Text style={styles.subtitle}>Login to manage your entities</Text>
                    </View>


                    <View style={styles.box}>
                        <View style={styles.fixedListContainer}>
                            {users?.length > 0 ? (
                                <>
                                    <Text style={styles.label}>Select a previously used number</Text>
                                    <FlatList
                                        data={users}
                                        renderItem={renderUser}
                                        keyExtractor={(item) => item.id}
                                        showsVerticalScrollIndicator={false}
                                        
                                    />
                                </>
                            ) : (
                                <NoDataCard />
                            )}
                        </View>

                        <TouchableOpacity onPress={handleLoginWithNew}>
                            {!showInput && (
                                <Text style={styles.link}>+ Login with a new number</Text>
                            )}
                        </TouchableOpacity>

                        {showInput && (
                            <View style={{ marginTop: 20 }}>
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
                                <TouchableOpacity style={styles.button} onPress={() => handleUserValidation("otp")}>
                                    {loading ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Text style={styles.buttonText}>Generate OTP</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        )}

                        {selected !== null && (
                            <View style={{ marginTop: 20 }}>
                                <TouchableOpacity style={styles.button} onPress={() => handleUserValidation("mpin")}>
                                    <Text style={styles.buttonText}>Continue</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        <View style={styles.footerRow}>
                            <TouchableOpacity>
                                <Text style={styles.footerLink}>Forgot MPIN ?</Text>
                            </TouchableOpacity>
                            <View style={styles.footerRowRight}>
                                <TouchableOpacity>
                                    <Text style={styles.footerLink}>Generate MPIN ?</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleAlreadyHaveMPIN}>
                                    <Text style={styles.footerLink}>Already have MPIN? </Text>
                                </TouchableOpacity>
                            </View>

                        </View>
                    </View>


                    <Text style={styles.bottomText}>Only for Admin and Employee</Text>

                    <CountryPickerModal
                        visible={countryModalVisible}
                        onClose={() => setCountryModalVisible(false)}
                        onSelect={(country: any) => setSelectedCountry(country)}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

function NoDataCard() {
    return (
        <View style={noDataStyles.container}>
            <View style={noDataStyles.iconWrap}>
                <Ionicons name="chatbubble-ellipses-outline" size={40} color="white" />
            </View>

            <Text style={noDataStyles.title}>No Numbers added yet</Text>

            <Text style={noDataStyles.subtitle}>
                Kindly proceed with adding a new number to enjoy the service.
            </Text>
        </View>
    );
}


const noDataStyles = StyleSheet.create({
    container: { alignItems: "center", paddingHorizontal: 12 },
    iconWrap: {
        backgroundColor: "#00b3b3",
        borderRadius: 50,
        padding: 20,
    },
    title: {
        marginTop: 20,
        fontSize: 16,
        fontWeight: "bold",
        color: "#000",
    },
    subtitle: {
        marginTop: 10,
        fontSize: 14,
        color: "#888",
        textAlign: "center",
    },
});


const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        backgroundColor: "#f5f6fa",
    },
    innerContainer: {
        flex: 1,
        justifyContent: "space-between",
    },
    header: {
        backgroundColor: Colors.light.primaryColor,
        paddingVertical: 80,
        alignItems: "center",
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    box: {
        backgroundColor: "#fff",
        minHeight:400,
        margin: 20,
        padding: 20,
        borderRadius: 15,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    fixedListContainer: {
        height: 300, // Fixed height region
        justifyContent: "center",
        // backgroundColor:"red"
    },
    label: {
        fontSize: 14,
        color: "#636e72",
        marginBottom: 10,
    },
   
    title: {
        fontSize: 22,
        color: "#fff",
        fontWeight: "700",
        marginTop: 10,
    },
    subtitle: {
        fontSize: 14,
        color: "#dcdde1",
        marginTop: 4,
    },
    // box: {
    //     backgroundColor: "#fff",
    //     margin: 20,
    //     padding: 20,
    //     borderRadius: 15,
    //     shadowColor: "#000",
    //     shadowOpacity: 0.1,
    //     shadowRadius: 4,
    //     elevation: 3,
    // },
    // label: {
    //     fontSize: 14,
    //     color: "#636e72",
    //     marginBottom: 10,
    // },
    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f1f2f6",
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    cardSelected: {
        borderWidth: 2,
        borderColor: Colors.light.primaryColor,
        backgroundColor: "#dff9fb",
    },
    number: {
        fontSize: 16,
        fontWeight: "600",
        color: "#2f3640",
    },
    role: {
        fontSize: 13,
        color: "#718093",
    },
    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: Colors.light.primaryColor,
        alignItems: "center",
        justifyContent: "center",
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.light.primaryColor,
    },
    link: {
        color: Colors.light.primaryColor,
        fontWeight: "600",
        marginTop: 8,
        textAlign: "center",
    },
    input: {
        backgroundColor: "#f1f2f6",
        padding: 15,
        borderRadius: 8,
        fontSize: 16,
        borderColor: "#ddd",
        borderWidth: 1,
        marginTop: 10,
    },
    button: {
        backgroundColor: Colors.light.primaryColor,
        padding: 15,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10,
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16,
    },
    footerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 30,
    },
    footerRowRight: {
        display: "flex",
        gap: 10,
        alignItems: "flex-end"
    },
    footerLink: {
        color: Colors.light.primaryColor,
        fontSize: 13,
    },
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
