import api from "@/api/axiosInstance";
import ENDPOINTS from "@/api/endPoints";
import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const { height } = Dimensions.get("window");

const formFields = [
    { label: "Name", type: "text", name: "name", placeholder: "Enter Name", required: true },
    { label: "Mobile No", type: "phone", name: "phone", placeholder: "Enter Mobile No" },
    { label: "Customer ID", type: "text", name: "customerId", placeholder: "Enter Customer ID" },
    { label: "Branch Name", type: "picklist", name: "branchName", options: ["TTD Square", "888", "999"] },
    { label: "Note", type: "text", name: "note", placeholder: "Enter Note" },
];

export default function CustomerForm() {
    const [formData, setFormData] = useState<{ [key: string]: string }>({});
    const [loading, setLoading] = useState(false);



    const handleBackNavigation = () => {
        router.replace("/(pages)/dashboard");
    };

    const handleChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const pickImage = async (fieldName: string) => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            alert("Permission to access camera roll is required!");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.7,
        });

        if (!result.canceled) {
            handleChange(fieldName, result.assets[0].uri);
        }
    };

    const validateForm = () => {
        for (const field of formFields) {
            if (field.required && !formData[field.name]) {
                Alert.alert("Validation Error", `${field.label} is required`);
                return false;
            }
        }
        return true;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        setLoading(true);
        try {
            const payload = {
                type: "Customer",
                name: formData.name,
                phone: formData.phone,
                customerId: formData.customerId,
                branchName: formData.branchName,
                note: formData.note,
            };

            const response = await api.post(ENDPOINTS.contacts.create, payload);
            const data = response.data;
            console.log(data, "data from backend !")

            if (data?.success === true) {
                setLoading(false);
                Alert.alert("Success", "Customer saved successfully", [
                    { text: "OK", onPress: () => router.replace("/(pages)/dashboard") },
                ]);
            }
        } catch (error) {
            console.error("Error saving customer:", error);
            Alert.alert("Error", "Something went wrong. Please try again.");
            setLoading(false);
        }
    };

    const renderField = (field: any) => {
        switch (field.type) {
            case "text":
            case "phone":
            case "number":
            case "email":
                return (
                    <TextInput
                        style={styles.input}
                        placeholder={field.placeholder}
                        keyboardType={
                            field.type === "phone"
                                ? "phone-pad"
                                : field.type === "number"
                                    ? "numeric"
                                    : field.type === "email"
                                        ? "email-address"
                                        : "default"
                        }
                        onChangeText={(value) => handleChange(field.name, value)}
                        value={formData[field.name] || ""}
                    />
                );

            case "picklist":
                return (
                    <View style={styles.pickerWrapper}>
                        <Picker
                            selectedValue={formData[field.name] || ""}
                            onValueChange={(value) => handleChange(field.name, value)}
                        >
                            <Picker.Item label="Select an option" value="" />
                            {field.options?.map((option: string, index: number) => (
                                <Picker.Item key={index} label={option} value={option} />
                            ))}
                        </Picker>
                    </View>
                );

            case "images":
                return (
                    <View style={{ marginTop: 8 }}>
                        <TouchableOpacity
                            style={styles.imageUploadButton}
                            onPress={() => pickImage(field.name)}
                        >
                            <Text style={{ color: "#555" }}>
                                {formData[field.name] ? "Change Image" : "Upload Image"}
                            </Text>
                        </TouchableOpacity>

                        {formData[field.name] ? (
                            <Image
                                source={{ uri: formData[field.name] }}
                                style={{ width: 100, height: 100, marginTop: 8, borderRadius: 8 }}
                            />
                        ) : null}
                    </View>
                );

            default:
                return null;
        }
    };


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
                <Text style={styles.headerTitle}>Customer Form</Text>
                <Ionicons name="ellipsis-vertical-outline" size={36} color={"#fff"} />
            </View>

            <ScrollView
                style={styles.card}
                contentContainerStyle={{ paddingBottom: 50 }}
                keyboardShouldPersistTaps="handled"
            >
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    {formFields.map((field, index) => (
                        <View key={index} style={styles.fieldContainer}>
                            <Text style={styles.label}>
                                {field.label} {field.required && <Text style={{ color: "red" }}>*</Text>}
                            </Text>
                            {renderField(field)}
                        </View>
                    ))}

                    <TouchableOpacity
                        style={[styles.nextButton, loading && { opacity: 0.7 }]}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.nextButtonText}>Save</Text>
                        )}
                    </TouchableOpacity>
                </KeyboardAvoidingView>
            </ScrollView>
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
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    card: {
        position: "absolute",
        top: height * 0.15,
        left: "5%",
        right: "5%",
        height: height * 0.7,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },

    headerTitle: { fontSize: 18, fontWeight: "700", textAlign: "center", color: "#fff" },
    fieldContainer: { marginBottom: 15 },
    label: { fontWeight: "bold", marginBottom: 6 },
    input: {
        borderWidth: 1,
        borderColor: Colors.light.primaryColor,
        borderRadius: 6,
        padding: 10,
    },
    nextButton: {
        backgroundColor: Colors.light.primaryColor,
        margin: 16,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: "center",
    },
    nextButtonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
    pickerWrapper: {
        borderWidth: 1,
        borderColor: Colors.light.primaryColor,
        borderRadius: 6,
        marginTop: 4,
    },
    imageUploadButton: {
        borderWidth: 1,
        borderColor: Colors.light.primaryColor,
        borderRadius: 6,
        padding: 12,
        alignItems: "center",
        marginTop: 4,
    },
});
