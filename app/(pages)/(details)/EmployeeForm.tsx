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
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";


const { height } = Dimensions.get("window");

const formFields = [
    { label: "Name", type: "text", name: "name", placeholder: "Enter Name", required: true },
    { label: "Mobile No", type: "phone", name: "phone", placeholder: "Enter Mobile No" },
    { label: "Email", type: "email", name: "email", placeholder: "Enter Email" },
    { label: "Parent No", type: "text", name: "parentNo", placeholder: "Enter Parent No" },
    { label: "Address", type: "text", name: "address", placeholder: "Enter Address" },
    { label: "Education", type: "text", name: "education", placeholder: "Enter Education" },
    { label: "Skills", type: "text", name: "skills", placeholder: "Enter Skills" },
    { label: "Father Name", type: "text", name: "fatherName", placeholder: "Enter Father Name" },
    { label: "Mother Name", type: "text", name: "motherName", placeholder: "Enter Mother Name" },
    { label: "Gender", type: "text", name: "gender", placeholder: "Enter Gender" },
    { label: "Passport No", type: "text", name: "passport", placeholder: "Enter Passport No" },
    // { label: "PAN Number", type: "text", name: "pan", placeholder: "Enter PAN Number" },
    // { label: "Aadhar Number", type: "text", name: "aadhar", placeholder: "Enter Aadhar Number" },
    { label: "DOB", type: "date", name: "dob" },
    { label: "Joining Date", type: "date", name: "joiningDate" },
    { label: "Salary (INR)", type: "number", name: "salary", placeholder: "Enter Salary" },
    { label: "Visa Type", type: "picklist", name: "visaType", options: ["Tourist", "ID"] },
    { label: "Visa Co Name", type: "text", name: "visaCoName", placeholder: "Enter Visa Co Name" },
    { label: "Hiring Type", type: "picklist", name: "hiringType", options: ["Full Time", "Part Time"] },
    { label: "Reference Name", type: "text", name: "reference", placeholder: "Enter Reference Name" },
    { label: "Image", type: "images", name: "images" },
];

export default function EmployeeForm() {
    const [formData, setFormData] = useState<{ [key: string]: any }>({});
    const [isUploading, setIsUploading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleBackNavigation = () => {
        router.replace("/(pages)/createContact");
    };

    const handleChange = (name: string, value: any) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const getMimeType = (uri: string) => {
        const ext = uri.split(".").pop()?.toLowerCase() || "";
        if (ext.includes("png")) return "image/png";
        if (ext.includes("jpg") || ext.includes("jpeg")) return "image/jpeg";
        if (ext.includes("heic")) return "image/heic";
        return "image/jpeg";
    };

    const uploadImage = async (uri: string): Promise<{ url: string; name: string; type: string }> => {
        const fd = new FormData();
        const fileName = uri.split("/").pop() || `file-${Date.now()}.jpg`;
        fd.append("files", { uri, name: fileName, type: getMimeType(uri) } as any);
        fd.append("folder", "identityProof");

        const response = await api.post(ENDPOINTS.image_management.upload, fd, {
            headers: { "Content-Type": "multipart/form-data" },
        });

        if (response?.data?.success && response.data.data?.files?.length > 0) {
            return response.data.data.files[0];
        }

        throw new Error(response?.data?.message || "Upload failed");
    };

    const pickImage = async (fieldName: string) => {
        const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!granted) {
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
        try {
            const uploadedFiles = await Promise.all(
                assets.map(asset => uploadImage(asset.uri))
            );

            const existing = (formData[fieldName] as any[]) || [];
            handleChange(fieldName, [...existing, ...uploadedFiles]);

            Alert.alert("Success", `${uploadedFiles.length} file(s) uploaded successfully`);
        } catch (err: any) {
            console.error("Upload error:", err);
            Alert.alert("Upload Error", err.message || "Failed to upload image(s).");
        } finally {
            setIsUploading(false);
        }
    };

    const removeImage = (fieldName: string, urlToRemove: string) => {
        const images = (formData[fieldName] as any[]) || [];
        handleChange(fieldName, images.filter(img => img.url !== urlToRemove));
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
                            disabled={isUploading}
                        >
                            <Text style={{ color: "#555" }}>
                                {isUploading ? "Uploading..." : "Upload Identity Proof"}
                            </Text>
                        </TouchableOpacity>

                        <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8 }}>
                            {formData[field.name]?.map((img: any, idx: number) => (
                                <View key={idx} style={{ position: "relative" }}>
                                    <Image
                                        source={{ uri: img.url }}
                                        style={{ width: 80, height: 80, margin: 4, borderRadius: 6 }}
                                    />
                                    <TouchableOpacity
                                        onPress={() => removeImage(field.name, img.url)}
                                        style={{
                                            position: "absolute",
                                            top: 2,
                                            right: 2,
                                            backgroundColor: "rgba(0,0,0,0.6)",
                                            borderRadius: 12,
                                            padding: 2,
                                        }}
                                    >
                                        <Ionicons name="close" size={16} color="#fff" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    </View>
                );

            default:
                return null;
        }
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

            const payload = {
                type: "Employee",
                name: formData.name,
                phone: formData.phone,
                parentNo: formData.parentNo || "",
                address: formData.address || "",
                education: formData.education || "",
                skills: formData.skills || "",
                fatherName: formData.fatherName || "",
                motherName: formData.motherName || "",
                gender: formData.gender || "",
                passportNo: formData.passport || "",
                dob: formData.dob || "",
                joiningDate: formData.joiningDate || "",
                salary: formData.salary || 0,
                visaType: formData.visaType || "",
                visaCoName: formData.visaCoName || "",
                hiringType: formData.hiringType || "",
                empReferenceName: formData.reference || "",
                employeeImages: formData.images || [],
            };

            console.log(payload, "payload");

            const response = await api.post(ENDPOINTS.contacts.create, payload);
            const data = response.data;

            if (data?.success === true) {
                Alert.alert("Success", "Employee saved successfully", [
                    { text: "OK", onPress: () => router.replace("/(pages)/dashboard") },
                ]);
            } else {
                Alert.alert("Error", data?.message || "Failed to save employee.");
            }

        } catch (error) {
            console.error("Submit error:", error);
            Alert.alert("Error", "Failed to save employee.");
        } finally {
            setIsSubmitting(false);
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
                <Text style={styles.headerTitle}>Employee Form</Text>
                <Ionicons name="ellipsis-vertical-outline" size={36} color={"#fff"} />
            </View>

            <KeyboardAwareScrollView
                style={styles.card}
                contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }}
                enableOnAndroid
                extraScrollHeight={30}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                enableAutomaticScroll>
                {formFields.map((field, index) => (
                    <View key={index} style={styles.fieldContainer}>
                        <Text style={styles.label}>
                            {field.label} {field.required && <Text style={{ color: "red" }}>*</Text>}
                        </Text>
                        {renderField(field)}
                    </View>
                ))}

                <TouchableOpacity style={styles.nextButton} disabled={isSubmitting} onPress={handleSubmit}>
                    {isSubmitting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.nextButtonText}>Save</Text>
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
