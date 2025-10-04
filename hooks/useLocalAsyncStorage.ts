import AsyncStorage from "@react-native-async-storage/async-storage";

export const Storage = {

  get: async (key : any) => {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (e) {
      console.error("Error reading from storage:", e);
      return null;
    }
  },

  set: async (key : any, value : any) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Error saving to storage:", e);
    }
  },


  remove: async (key : any) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.error("Error removing from storage:", e);
    }
  },

 
  clearAll: async () => {
    try {
      await AsyncStorage.clear();
    } catch (e) {
      console.error("Error clearing storage:", e);
    }
  },
};
