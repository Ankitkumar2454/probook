import api from "@/api/axiosInstance";
import ENDPOINTS from "@/api/endPoints";
import { Colors } from "@/constants/theme";
import { ImageObject } from "@/constants/types";
import { Ionicons } from "@expo/vector-icons";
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
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const { height } = Dimensions.get("window");

const formFields = [
  { label: "Type", name: "type", type: "text", placeholder: "Enter Type", required: true },
  { label: "Name", name: "name", type: "text", placeholder: "Enter Name" },
  { label: "Email", name: "privateEmail", type: "text", placeholder: "Enter Email" },
  { label: "Mobile No", name: "phone", type: "phone", placeholder: "Enter Mobile Number" },
  { label: "Note", name: "note", type: "text", placeholder: "Enter Note" },
  { label: "Private Image", name: "privateImages", type: "images" },
];


type FormValue = string | ImageObject[];

export default function ClientForm() {
  const [formData, setFormData] = useState<{ [key: string]: FormValue }>({ privateImages: [] });
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleBackNavigation = () => {
    router.replace("/(pages)/createContact");
  };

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

  const uploadImage = async (uri: string): Promise<ImageObject> => {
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
    if (!assets.length) return;

    setIsUploading(true);
    try {
      const uploadedFiles = await Promise.all(assets.map(asset => uploadImage(asset.uri)));
      const existing = (formData[fieldName] as ImageObject[]) || [];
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
    const images = (formData[fieldName] as ImageObject[]) || [];
    handleChange(fieldName, images.filter(img => img.url !== urlToRemove));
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

    setLoading(true);
    try {
      const payload = {
        type: "Private",
        name: formData.name,
        phone: formData.phone,
        privateEmail: formData.privateEmail,
        note: formData.note,
        privateImages: ((formData.privateImages as ImageObject[]) || []),
      };

      console.log(payload , "backend payload");

      const response = await api.post(ENDPOINTS.contacts.create, payload);
      if (response.data?.success) {
        Alert.alert("Success", "Private saved successfully", [
          { text: "OK", onPress: () => router.replace("/(pages)/dashboard") },
        ]);
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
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
            value={(formData[field.name] as string) || ""}
            onChangeText={v => handleChange(field.name, v)}
          />
        );

      case "images":
        const images = (formData[field.name] as ImageObject[]) || [];
        return (
          <View style={{ marginTop: 8 }}>
            <TouchableOpacity
              style={styles.imageUploadButton}
              onPress={() => pickImage(field.name)}
              disabled={isUploading}
            >
              <Text style={{ color: "#555" }}>
                {isUploading ? "Uploading..." : images.length > 0 ? "Add More Images" : "Upload Images"}
              </Text>
            </TouchableOpacity>

            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8 }}>
              {images.map((img, idx) => (
                <View key={idx} style={{ position: "relative" }}>
                  <Image source={{ uri: img.url }} style={{ width: 100, height: 100, margin: 4, borderRadius: 8 }} />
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
                    onPress={() => removeImage(field.name, img.url)}
                  >
                    <Text style={{ color: "#fff", fontWeight: "bold" }}>×</Text>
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

  return (
    <View style={styles.container}>
      <View style={styles.topBackground} />
      <View style={styles.bottomBackground} />

      <View style={styles.header}>
        <Ionicons onPress={handleBackNavigation} name="chevron-back-outline" size={36} color="#fff" />
        <Text style={styles.headerTitle}>Private Form</Text>
        <Ionicons name="ellipsis-vertical-outline" size={36} color="#fff" />
      </View>

      <KeyboardAwareScrollView
        style={styles.card}
        contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }}
        enableOnAndroid
        extraScrollHeight={30}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {formFields.map((field, idx) => (
          <View key={idx} style={styles.fieldContainer}>
            <Text style={styles.label}>
              {field.label} {field.required && <Text style={{ color: "red" }}>*</Text>}
            </Text>
            {renderField(field)}
          </View>
        ))}

        <TouchableOpacity style={styles.nextButton} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.nextButtonText}>Save</Text>}
        </TouchableOpacity>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  topBackground: { flex: 1, backgroundColor: Colors.light.primaryColor },
  bottomBackground: { flex: 1, backgroundColor: "#fff" },
  pickerWrapper: { borderWidth: 1, borderColor: Colors.light.primaryColor, borderRadius: 6, marginTop: 4 },
  imageUploadButton: { borderWidth: 1, borderColor: Colors.light.primaryColor, borderRadius: 6, padding: 12, alignItems: "center", marginTop: 4 },
  header: { position: "absolute", height: height * 0.05, top: height * 0.08, left: "5%", right: "5%", borderRadius: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  card: { position: "absolute", top: height * 0.15, left: "5%", right: "5%", height: height * 0.8, backgroundColor: "#fff", borderRadius: 16, padding: 16, elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6 },
  headerTitle: { fontSize: 18, fontWeight: "700", textAlign: "center", color: "#fff" },
  fieldContainer: { marginBottom: 15 },
  label: { fontWeight: "bold", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: Colors.light.primaryColor, borderRadius: 6, padding: 10 },
  nextButton: { backgroundColor: Colors.light.primaryColor, marginTop: 20, paddingVertical: 14, borderRadius: 8, alignItems: "center" },
  nextButtonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
