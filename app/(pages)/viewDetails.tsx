import { Colors } from "@/constants/theme";
import { Storage } from "@/hooks/useLocalAsyncStorage";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Dimensions, Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const { height } = Dimensions.get("window");

export default function ContactDetails() {
    const { details } = useLocalSearchParams();
    const [user, setuser] = useState<any>();
    const [role, setRole] = useState<string>("");

    const handleIntialSetup = async () => {
        const data = await Storage.get("user-data");
        setRole(data?.user?.userType);
        let detailsObj;
        try {
            detailsObj = JSON.parse(details as string);
            console.log(detailsObj , "obj")
            setuser(detailsObj);
        } catch (err) {
            console.error("Failed to parse details:", err);
        }
    }

    const handleBack = () => {
        router.replace("/(pages)/dashboard")
    }

    const handleCall = (phoneNumber: string) => {
        const url = `tel:${phoneNumber}`;

        Linking.canOpenURL(url)
            .then((supported) => {
                if (supported) {
                    Linking.openURL(url);
                } else {
                    Alert.alert("Error", "Your device does not support calling");
                }
            })
            .catch((err) => console.error("Dial error:", err));
    };

    const handleShare = () => {
        Alert.alert("Share", "This would trigger the share sheet.");
    };

    useEffect(() => {
        handleIntialSetup();
    }, [])

    const getRandomImage = () => {
        const URLS = [
            "https://api.dicebear.com/9.x/lorelei/svg?seed=Wyatt",
            "https://api.dicebear.com/9.x/lorelei/svg?seed=Liam",
            "https://api.dicebear.com/9.x/lorelei/svg?seed=Jessica",
            "https://api.dicebear.com/9.x/lorelei/svg?seed=Alexander",
            "https://api.dicebear.com/9.x/lorelei/svg?seed=Nolan",
        ]
        const num = Math.floor(Math.random() * 5) + 1;
        return URLS[num];
    }

    return (
        <View style={styles.container}>
            <View style={styles.topBackground} />
            <View style={styles.bottomBackground} />

            <View style={styles.header}>
                <Ionicons
                    name="chevron-back-outline"
                    size={32}
                    color={"#fff"}
                    onPress={handleBack}
                />
                <Text style={styles.headerTitle}>Contact Details</Text>
                <View style={styles.headerInner}>
                    <Ionicons name="create-outline" size={28} color={"#fff"} />
                    {
                        role === "Admin" && <Ionicons name="ellipsis-vertical-outline" size={36} color={"#fff"} />
                    }
                </View>
            </View>

            <View style={styles.card}>
                <Image
                    source={{ uri: getRandomImage() }}
                    style={styles.avatar}
                />
                <Text style={styles.name}>{user?.name || user?.referanceName}</Text>
                <Text style={styles.subtitle}>{user?.type}</Text>
                <Text style={styles.id}>ID : {user?._id}</Text>

                <View style={styles.infoRow}>
                    <Text style={styles.label}>Phone</Text>
                    <Text style={styles.value}>{user?.phone || user?.referenceMobNo}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Email</Text>
                    <Text style={styles.value}>{user?.privateEmail || "ethan.carter@example.com"}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Department</Text>
                    <Text style={styles.value}>Sales</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Role</Text>
                    <Text style={styles.value}>Manager</Text>
                </View>

                {/* Buttons */}
                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.callButton} onPress={() => handleCall(user?.phone || user?.referenceMobNo)}>
                        <Ionicons name="call" size={18} color="#fff" />
                        <Text style={styles.buttonText}>Call</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                        <Ionicons name="share-social-outline" size={18} color={Colors.light.primaryColor} />
                        <Text style={styles.shareText}>Share</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },
    topBackground: { flex: 1, backgroundColor: Colors.light.primaryColor },
    bottomBackground: { flex: 1, backgroundColor: "#fff" },
    header: {
        position: "absolute",
        top: height * 0.08,
        left: "5%",
        right: "5%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    headerInner: {
        display: "flex",
        flexDirection: "row"
    },
    headerTitle: { fontSize: 18, fontWeight: "700", color: "#fff" },
    card: {
        position: "absolute",
        top: height * 0.15,
        left: "5%",
        right: "5%",
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        alignItems: "center",
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    avatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        marginBottom: 10,
    },
    name: { fontSize: 20, fontWeight: "bold", color: "#333" },
    subtitle: { fontSize: 14, color: Colors.light.primaryColor, marginBottom: 2 },
    id: { fontSize: 12, color: "#888", marginBottom: 20 },
    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "100%",
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    label: { color: Colors.light.primaryColor, fontWeight: "600" },
    value: { color: "#333", fontSize: 14 },
    buttonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 25,
        width: "100%",
    },
    callButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.light.primaryColor,
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 8,
    },
    shareButton: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: Colors.light.primaryColor,
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 8,
    },
    buttonText: { color: "#fff", marginLeft: 8, fontWeight: "600" },
    shareText: { color: Colors.light.primaryColor, marginLeft: 8, fontWeight: "600" },
});
