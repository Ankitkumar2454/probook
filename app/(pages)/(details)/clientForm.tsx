import api from "@/api/axiosInstance";
import ENDPOINTS from "@/api/endPoints";
import { Colors } from "@/constants/theme";
import { Storage } from "@/hooks/useLocalAsyncStorage";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const { height } = Dimensions.get("window");

const formFields = [
    { label: "Group Name", name: "groupName", type: "text", placeholder: "Enter Group Name", required: true },
    { label: "Branch Owner Name", name: "branchOwnerName", type: "text", placeholder: "Enter Branch Owner Name" },
    { label: "Branch Owner Mobile No", name: "branchOwnerMobileNo", type: "phone", placeholder: "Enter Mobile No" },
    { label: "Branch Name", name: "branchName", type: "picklist", options: ["222", "888", "999"] },
    { label: "Reference Name", name: "referenceName", type: "text", placeholder: "Enter Reference Name" },
    { label: "Reference Mobile No", name: "referenceMobNo", type: "phone", placeholder: "Enter Reference Mobile" },
    { label: "Note", name: "note", type: "text", placeholder: "Enter Note" },
];

type FormValue = string | string[];

export default function ClientForm() {
    const [formData, setFormData] = useState<{ [key: string]: FormValue }>({});
    const [isUploading, setIsUploading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleIntialSetup = async () => {
        Storage.get("user-data").then((data) => {
            if (data) console.log("User Data from Storage:", data);
        });
    };

    const handleBackNavigation = () => router.replace("/(pages)/createContact");

    const handleChange = (name: string, value: FormValue) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const getMimeType = (uri: string) => {
        const ext = uri.split(".").pop()?.toLowerCase() || "";
        if (ext.includes("png")) return "image/png";
        if (ext.includes("jpg") || ext.includes("jpeg")) return "image/jpeg";
        if (ext.includes("heic")) return "image/heic";
        return "image/jpeg";
    };

    const uploadImage = async (uri: string): Promise<string> => {
        const formData = new FormData();
        const fileName = uri.split("/").pop() || `file-${Date.now()}.jpg`;
        formData.append("files", { uri, name: fileName, type: getMimeType(uri) } as any);

        const response = await api.post(ENDPOINTS.image_management.upload, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });

        if (response?.data?.success && response.data.data?.files?.length > 0)
            return response.data.data.files[0].url;

        throw new Error(response?.data?.message || "Upload failed");
    };

    const pickImage = async (fieldName: string) => {
        try {
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permissionResult.granted) {
                Alert.alert("Permission required", "Permission to access gallery is required!");
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: false,
                allowsMultipleSelection: true,
                quality: 0.7,
            });

            if (result.canceled) return;

            const assets = result.assets ?? [];
            if (assets.length === 0) return;

            setIsUploading(true);

            const uploadPromises = assets.map(asset => {
                if (!asset.uri) throw new Error("Missing URI");
                return uploadImage(asset.uri);
            });

            const uploadedUrls = await Promise.all(uploadPromises);
            const existing = (formData[fieldName] as string[]) || [];
            handleChange(fieldName, [...existing, ...uploadedUrls]);

            Alert.alert("Success", `${uploadedUrls.length} file(s) uploaded successfully`);
        } catch (err: any) {
            console.error("Upload error:", err);
            Alert.alert("Upload Error", err.message || "Failed to upload image(s).");
        } finally {
            setIsUploading(false);
        }
    };

    const removeImage = (fieldName: string, uriToRemove: string) => {
        const images = (formData[fieldName] as string[]) || [];
        handleChange(fieldName, images.filter(uri => uri !== uriToRemove));
    };

    const validateForm = () => {
        for (let field of formFields) {
            if (field.required && !formData[field.name]) {
                Alert.alert("Validation Error", `${field.label} is required`);
                return false;
            }
        }
        return true;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        setIsSubmitting(true);
        try {
            const payload = { ...formData, type: "Client" };
            await api.post(ENDPOINTS.contacts.create, payload);

            Alert.alert("Success", "Client saved successfully!", [
                { text: "OK", onPress: () => router.replace("/(pages)/dashboard") },
            ]);
        } catch (error) {
            console.error("Submit error:", error);
            Alert.alert("Error", "Failed to save client.");
        } finally {
            setIsSubmitting(false);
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
                        value={(formData[field.name] as string) || ""}
                        scrollEnabled={false}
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
                const images = (formData[field.name] as string[]) || [];
                return (
                    <View style={{ marginTop: 8 }}>
                        <TouchableOpacity
                            style={styles.imageUploadButton}
                            onPress={() => pickImage(field.name)}
                            disabled={isUploading}
                        >
                            {isUploading ? (
                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                    <ActivityIndicator />
                                    <Text style={{ color: "#555", marginLeft: 8 }}>Uploading...</Text>
                                </View>
                            ) : (
                                <Text style={{ color: "#555" }}>
                                    {images.length > 0 ? "Add More Images" : "Upload Images"}
                                </Text>
                            )}
                        </TouchableOpacity>

                        {images.length > 0 && (
                            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8 }}>
                                {images.map((uri, index) => (
                                    <View key={index} style={{ position: "relative" }}>
                                        <Image
                                            source={{ uri }}
                                            style={{ width: 100, height: 100, margin: 4, borderRadius: 8 }}
                                        />
                                        <TouchableOpacity
                                            style={{
                                                position: "absolute",
                                                top: -6,
                                                right: -6,
                                                backgroundColor: "red",
                                                borderRadius: 12,
                                                width: 24,
                                                height: 24,
                                                justifyContent: "center",
                                                alignItems: "center",
                                            }}
                                            onPress={() => removeImage(field.name, uri)}
                                        >
                                            <Text style={{ color: "#fff", fontWeight: "bold" }}>×</Text>
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                );

            default:
                return null;
        }
    };

    useEffect(() => {
        handleIntialSetup();
    }, []);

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
                <Text style={styles.headerTitle}>Client Form</Text>
                <Ionicons name="ellipsis-vertical-outline" size={36} color={"#fff"} />
            </View>

            <KeyboardAwareScrollView
                style={styles.card}
                contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }}
                enableOnAndroid
                extraScrollHeight={30}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                enableAutomaticScroll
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
                    style={[styles.nextButton, isSubmitting && { opacity: 0.7 }]}
                    onPress={handleSubmit}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.nextButtonText}>Submit</Text>
                    )}
                </TouchableOpacity>
            </KeyboardAwareScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },
    topBackground: { flex: 1, backgroundColor: Colors.light.primaryColor },
    bottomBackground: { flex: 1, backgroundColor: "#fff" },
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
        marginTop: 20,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: "center",
    },
    nextButtonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
