import { Colors } from "@/constants/theme";
import { Storage } from "@/hooks/useLocalAsyncStorage";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const { height } = Dimensions.get("window");


const allContactTypes = [
    { id: "1", title: "Client", desc: "Select This for Managing Clients details", formName: "clientForm" },
    { id: "2", title: "Vendor", desc: "Select This for Managing Vendor detail", formName: "vendorForm" },
    { id: "3", title: "Employee", desc: "Select This for Managing Employee detail", formName: "employeeForm" },
    { id: "4", title: "Customer", desc: "Select This for Managing Customer detail", formName: "customerForm" },
    { id: "5", title: "Private", desc: "Select This for Managing Private detail", formName: "privateForm" },
];

export default function TwoToneLayout() {
    const [selected, setSelected] = useState<string | null>("1");
    const [currentUser, setCurrentUser] = useState<any>()
    const [contactTypes, setContactTypes] = useState<any[]>([]);

    const roleToContacts: Record<string, string[]> = {
        ADMIN: ["1", "2", "3", "4", "5"],
        EMPLOYEE: ["4"],
        MANAGER: ["1", "2", "3", "4"],
        GENERAL: []
    };



    const renderItem = ({ item }: any) => {
        console.log(typeof item , selected , "test")
        return (
            <TouchableOpacity
                style={[
                    styles.contactCard,
                    selected && selected === item && { borderColor: Colors.light.primaryColor },
                ]}
                onPress={() => setSelected(item)}
            >
                <View style={styles.row}>
                    <Ionicons
                        name="person-circle-outline"
                        size={36}
                        color={Colors.light.primaryColor}
                    />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.contactTitle}>{allContactTypes[+item-1]?.title}</Text>
                        <Text style={styles.subtitle}>{allContactTypes[+item-1]?.desc}</Text>
                    </View>

                    <View style={styles.radioOuter}>
                        {selected == item && <View style={styles.radioInner} />}
                    </View>
                </View>
            </TouchableOpacity>
        )
    };

    const handleIntialSetup = async () => {
        Storage.get("user-data").then((data) => {
            if (data) {
                console.log("User Data from Storage:", data);

                const userType = data?.user?.userType?.toUpperCase();
                setCurrentUser({
                    phone: data?.user?.phoneNumber,
                    userType
                });
                console.log(userType)

                if (userType === "GENERAL") {
                    router.replace("/(pages)/(details)/privateForm");
                } else {
                    const allowedIds = roleToContacts[userType] || [];
                    const filtered = allContactTypes.filter(c => allowedIds.includes(c.id));
                    console.log(filtered)
                    setContactTypes(allowedIds);
                }
            } else {
                console.error("No user data found in storage.");
            }
        });
    };


    const handleCreateContactNavigation = () => {
        console.log(selected, "selected");
        if (selected) {
            let path:
                | "/(pages)/(details)/clientForm"
                | "/(pages)/(details)/venderForm"
                | "/(pages)/(details)/EmployeeForm"
                | "/(pages)/(details)/customerForm"
                | "/(pages)/(details)/privateForm"
                | "" = "";
            switch (selected) {
                case '1': path = '/(pages)/(details)/clientForm'; break;
                case '2': path = '/(pages)/(details)/venderForm'; break;
                case '3': path = '/(pages)/(details)/EmployeeForm'; break;
                case '4': path = '/(pages)/(details)/customerForm'; break;
                case '5': path = '/(pages)/(details)/privateForm'; break;
                default: path = ''; break;
            }
            if (path) {
                router.replace(path);
            }
        }
    }

    const handleBackNavigation = () => {
        router.replace("/(pages)/dashboard");
    }

    useEffect(() => {
        handleIntialSetup();
    }, [])

    return (
        <View style={styles.container}>

            <View style={styles.topBackground} />

            <View style={styles.bottomBackground} />

            <View style={styles.header}>
                <Ionicons
                    onPress={handleBackNavigation}
                    name="chevron-back-outline"
                    size={36}
                    color={"#fff"}
                />
                <Text style={styles.headerTitle}>New Contact</Text>
                <Ionicons
                    name="ellipsis-vertical-outline"
                    size={36}
                    color={"#fff"}
                />
            </View>

            <View style={styles.card}>

                <FlatList
                    data={contactTypes}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 16 }}
                    showsVerticalScrollIndicator={false}
                />

                {/* Next Button */}
                <TouchableOpacity
                    style={[
                        styles.nextButton,
                        !selected && { backgroundColor: "#b2dfdb" },
                    ]}
                    disabled={!selected}
                    onPress={handleCreateContactNavigation}
                >
                    <Text style={styles.nextButtonText}>Next</Text>
                </TouchableOpacity>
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
        height: height * 0.05,
        top: height * 0.08,
        left: "5%",
        right: "5%",
        borderRadius: 16,
        display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center",

    },

    card: {
        position: "absolute",
        top: height * 0.15,
        left: "5%",
        right: "5%",
        height: height * 0.75,
        backgroundColor: "#fff",
        borderRadius: 16,
        paddingVertical: 16,
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 10,
        color: "#fff",
    },

    contactCard: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
        backgroundColor: "#fff",
    },
    row: {
        flexDirection: "row",
        alignItems: "center"
    },
    contactTitle: {
        fontSize: 15,
        fontWeight: "600",
        color: "black"
    },
    subtitle: {
        fontSize: 13,
        color: "#777",
        marginTop: 2
    },

    radioOuter: {
        width: 20,
        height: 20,
        borderRadius: 10,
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

    nextButton: {
        backgroundColor: Colors.light.primaryColor,
        margin: 16,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: "center",
    },
    nextButtonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
