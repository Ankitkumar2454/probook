import api from "@/api/axiosInstance";
import ENDPOINTS from "@/api/endPoints";
import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { FlatList, ScrollView, TextInput } from "react-native-gesture-handler";
import Modal from "react-native-modal";
const windowHeight = Dimensions.get('window').height;

export default function ContactsScreen() {
    const [search, setSearch] = useState("");
    const [contacts, setContacts] = useState<any>([]);
    const [filterType, setFilterType] = useState<"branch" | "type" | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isModalVisible, setModalVisible] = useState(false);
    const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
    const [selectedTypes, setSelectedTypes] = useState<string[]>([]);


    const openFilter = (type: "branch" | "type") => {
        setFilterType(type);
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
        setFilterType(null);
    };

    const toggleOption = (opt: string) => {
        if (filterType === "branch") {
            setSelectedBranches((prev) =>
                prev.includes(opt) ? prev.filter((b) => b !== opt) : [...prev, opt]
            );
        } else if (filterType === "type") {
            setSelectedTypes((prev) =>
                prev.includes(opt) ? prev.filter((t) => t !== opt) : [...prev, opt]
            );
        }
    };

    const filteredContacts = contacts.filter((c: any) => {
        const matchesSearch =
            search === "" ||
            c.name?.toLowerCase().includes(search.toLowerCase()) ||
            c.phone?.includes(search);

        const matchesBranch =
            selectedBranches.length === 0 || selectedBranches.includes(c.branch);

        const matchesType =
            selectedTypes.length === 0 || selectedTypes.includes(c.tag);

        return matchesSearch && matchesBranch && matchesType;
    });


    const branchOptions = ["222", "888", "999"];
    const typeOptions = ["Customer", "Vendor", "Client", "Employee", "Private"];

    const options = filterType === "branch" ? branchOptions : typeOptions;

    const handleCardPress = (item: any) => {
        router.push({
            pathname: "/(pages)/viewDetails",
            params: { details: JSON.stringify(item) }
        })
    }

    const renderContact = ({ item }: any) => (
        <Pressable onPress={() => handleCardPress(item)}>
            <View style={styles.contactRow} >
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {item.name ? item.name.substring(0, 2).toUpperCase() : "?"}
                    </Text>
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.phone}>{item.phone}</Text>
                </View>
                {item.tag ? (
                    <View style={styles.tag}>
                        <Text style={styles.tagText}>{item.tag}</Text>
                    </View>
                ) : null}
            </View>
        </Pressable>
    );


    const handleCreateContactNavigation = () => {
        router.replace("/(pages)/createContact");
    }


    const getAllContacts = async (types: any, branches: any) => {
        try {
            setLoading(true);
            const payload = {
                types: [],
                branches: []
            }
            const data = await api.post(ENDPOINTS.contacts.filter, payload);
            const contacts = await data.data.data;

            const dummyData = contacts?.data?.map((ele: any, id: number) => {
                return {
                    id: id,
                    name: ele?.name || ele?.referenceName,
                    phone: ele.phone || ele?.referenceMobNo,
                    tag: ele?.type,
                    ...ele
                }
            })

            setContacts(dummyData);
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getAllContacts([], []);
    }, [])

    return (
        <>
            <View style={contacts?.length === 0 ? styles?.emptyContainer : styles.container}>
                <View style={contacts?.length === 0 ? styles?.emptyHeader : styles.header}>
                    <Ionicons name="menu" size={24} color="#fff" />
                    <Text style={styles.headerTitle}>Contacts</Text>
                    <Ionicons name="refresh" size={22} color="#fff" onPress={() => {

                        getAllContacts([], [])
                        setSelectedBranches([]);
                        setSelectedTypes([]);
                    }
                    } />
                </View>

                {loading && (
                    <View style={styles.loaderOverlay}>
                        <View style={styles.loaderCard}>
                            <ActivityIndicator size="large" color={Colors.light.primaryColor} />
                            <Text style={styles.loaderText}>
                                Please hold on, we are fetching the contacts
                            </Text>
                        </View>
                    </View>
                )}

                {contacts.length === 0 && loading === false ? (
                    <EmptyContactsCard onAddContact={handleCreateContactNavigation} />
                ) : (
                    <>
                        <View style={styles.searchWrapper}>
                            <Ionicons name="search" size={18} color="#718093" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search by name, number, or notes"
                                placeholderTextColor="#999"
                                value={search}
                                onChangeText={setSearch}
                            />
                        </View>

                        <View style={styles.filterRow}>
                            <TouchableOpacity
                                style={styles.filterButton}
                                onPress={() => openFilter("branch")}
                            >
                                <Text style={styles.filterText}>Branch ▼</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.filterButton}
                                onPress={() => openFilter("type")}
                            >
                                <Text style={styles.filterText}>Type ▼</Text>
                            </TouchableOpacity>
                        </View>


                        <ScrollView style={{ flex: 1, borderRadius: 20 }}>
                            <FlatList
                                data={filteredContacts}
                                keyExtractor={(item) => item.id.toString()}
                                renderItem={renderContact}
                                contentContainerStyle={{
                                    backgroundColor: "white",
                                    borderRadius: 20,
                                    paddingTop: 20,
                                    paddingBottom: 40,
                                    minHeight: windowHeight
                                }}
                                style={{ flex: 1 }}
                            />
                        </ScrollView>


                        <TouchableOpacity style={styles.fab} onPress={handleCreateContactNavigation}>
                            <Ionicons name="add" size={30} color="#fff" />
                        </TouchableOpacity>
                    </>
                )}
            </View>

            <Modal
                isVisible={isModalVisible}
                onBackdropPress={closeModal}
                onSwipeComplete={closeModal}
                swipeDirection="down"
                style={styles.modal}
            >
                <View style={styles.modalContent}>
                    <View style={styles.modalHandle} />
                    <Text style={styles.modalTitle}>
                        {filterType === "branch" ? "Select Branch" : "Select Type"}
                    </Text>

                    {options.map((opt, index) => {
                        const isSelected =
                            filterType === "branch"
                                ? selectedBranches.includes(opt)
                                : selectedTypes.includes(opt);

                        return (
                            <TouchableOpacity
                                key={index}
                                style={[
                                    styles.option,
                                    { backgroundColor: isSelected ? Colors.light.primaryColor : "#f0f0f0" }
                                ]}
                                onPress={() => toggleOption(opt)}
                            >
                                <Text
                                    style={[
                                        styles.optionText,
                                        { color: isSelected ? "white" : "black" }
                                    ]}
                                >
                                    {opt}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}

                </View>
            </Modal>
        </>

    );
}

const EmptyContactsCard = ({ onAddContact }: any) => {
    return (
        <View style={styles.card}>
            <View style={styles.iconContainer}>
                <Ionicons name="person-remove-outline" size={60} color="#fff" />
            </View>
            <Text style={styles.title}>No Numbers added yet</Text>
            <Text style={styles.subtitle}>
                Kindly proceed with adding new contacts to enjoy the service.
            </Text>
            <TouchableOpacity style={styles.button} onPress={onAddContact}>
                <Text style={styles.buttonText}>Add New Contact</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.light.primaryColor },
    emptyContainer: { flex: 1, backgroundColor: Colors.light.primaryColor, alignItems: "center" },
    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        height: windowHeight - 200,
    },
    header: {
        marginTop: 30,
        minHeight: 50,
        margin: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    emptyHeader: {
        marginTop: 30,
        minHeight: 50,
        margin: 20,
        width: "90%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    headerTitle: { color: "#fff", fontSize: 18, fontWeight: "600" },
    searchWrapper: {
        flexDirection: "row",
        backgroundColor: "#fff",
        margin: 15,
        paddingHorizontal: 10,
        borderRadius: 10,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#dcdde1",
    },
    searchInput: { flex: 1, height: 40, marginLeft: 6 },
    filterRow: {
        flexDirection: "row",
        marginHorizontal: 15,
        marginBottom: 10,
        gap: 10,
    },
    filterButton: {
        backgroundColor: "white",
        paddingVertical: 6,
        paddingHorizontal: 14,
        borderRadius: 20,
    },
    filterText: { color: Colors.light.primaryColor, fontWeight: "600" },
    contactRow: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        marginHorizontal: 15,
        marginBottom: 8,
        borderRadius: 10,
        padding: 12,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
    },
    avatar: {
        width: 45,
        height: 45,
        borderRadius: 25,
        backgroundColor: "#dff9fb",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    avatarText: {
        color: Colors.light.primaryColor,
        fontWeight: "700",
        fontSize: 14,
    },
    name: { fontSize: 16, fontWeight: "600", color: "#2f3640" },
    phone: { fontSize: 13, color: "#718093" },
    tag: {
        backgroundColor: "#dff9fb",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    tagText: {
        color: Colors.light.primaryColor,
        fontSize: 12,
        fontWeight: "600",
    },
    fab: {
        position: "absolute",
        bottom: 105,
        right: 25,
        backgroundColor: Colors.light.primaryColor,
        width: 55,
        height: 55,
        borderRadius: 30,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    card: {
        width: 300,
        height: 380,
        backgroundColor: "#fff",
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 5,
    },
    iconContainer: {
        backgroundColor: Colors.light.primaryColor,
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: "600",
        color: "#333",
        marginBottom: 10,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 14,
        color: "#777",
        textAlign: "center",
        marginBottom: 20,
    },
    button: {
        backgroundColor: Colors.light.primaryColor,
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    buttonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    modal: {
        justifyContent: "flex-end",
        margin: 0,
    },
    modalContent: {
        backgroundColor: "white",
        padding: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    modalHandle: {
        width: 50,
        height: 5,
        backgroundColor: "#ccc",
        borderRadius: 3,
        alignSelf: "center",
        marginBottom: 10,
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 15,
        textAlign: "center",
    },
    option: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
        borderRadius: 20,
        marginVertical: 10
    },
    optionText: { fontSize: 15, color: "#333", textAlign: "center" },
    loaderOverlay: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "rgba(0,0,0,0.1)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 999,
    },

    loaderCard: {
        width: 280,
        padding: 20,
        backgroundColor: "#fff",
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 5,
    },
    loaderText: {
        marginTop: 12,
        fontSize: 14,
        fontWeight: "500",
        color: "#555",
        textAlign: "center",
    },
});
