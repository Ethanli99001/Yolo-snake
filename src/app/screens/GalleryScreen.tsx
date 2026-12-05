
import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ScanManager,
  type SavedScan,
} from "../../utils/ScanManager";

import snakeData from "../../../data/snakeData.json";

// Snake Data Type
type Snake = {
  id: string;
  commonName: string;
  scientificName: string;
  conservationStatus: string;
  venomous: boolean;
  imageKey: string;
};

// Snake classification to JSON Snake Data
function getSnakeData(label: string): Snake | undefined {
  const normalizedLabel = label
    .replace(/_/g, " ")
    .toLowerCase()
    .trim();

  return (snakeData as Snake[]).find(
    (snake) =>
      snake.scientificName.toLowerCase() === normalizedLabel
  );
}

// Gallery Screen
export default function GalleryScreen() {

  // Variables
  const [scans, setScans] = useState<SavedScan[]>([]);
  const [selectedScan, setSelectedScan] =
    useState<SavedScan | null>(null);
  const [loading, setLoading] = useState(true);

  // Load saved scans when Gallery opens
  useEffect(() => {
    let active = true;

    async function loadScans() {
      try {
        const results = await ScanManager.loadScans();

        if (active) {
          setScans(results);
        }
      } catch (error) {
        console.error("Unable to load scans:", error);

        if (active) {
          Alert.alert(
            "Error",
            "Unable to load saved scans."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadScans();

    return () => {
      active = false;
    };
  }, []);

  // Delete a saved scan
  function confirmDelete(scan: SavedScan) {
    Alert.alert(
      "Delete Scan",
      "Are you sure you want to delete this scan?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await ScanManager.deleteScan(scan.id);

              setScans((current) =>
                current.filter(
                  (item) => item.id !== scan.id
                )
              );

              setSelectedScan(null);
            } catch (error) {
              Alert.alert(
                "Error",
                "Unable to delete scan."
              );
            }
          },
        },
      ]
    );
  }

  // Gallery Display
  return (
    <View style={styles.container}>

      {/* Screen Title */}
      <Text style={styles.title}>
        Scan History
      </Text>

      {/* Loading Indicator or Gallery */}
      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={scans}
          keyExtractor={(item) => item.id}
          numColumns={3}
          contentContainerStyle={styles.gallery}
          renderItem={({ item }) => (
            <Pressable
              style={styles.photoContainer}
              onPress={() => setSelectedScan(item)}
            >
              <Image
                source={{ uri: item.imageUri }}
                style={styles.thumbnail}
                resizeMode="cover"
              />
            </Pressable>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No saved scans yet.
            </Text>
          }
        />
      )}

      {/* Full Image View */}
      <Modal
        visible={selectedScan !== null}
        animationType="slide"
        onRequestClose={() => setSelectedScan(null)}
      >
        <SafeAreaView style={styles.modalContainer}>

          {/* Top Navigation Buttons */}
          <View style={styles.topBar}>

            {/* Delete Button */}
            {selectedScan && (
              <TouchableOpacity
                style={styles.deleteTextButton}
                onPress={() => confirmDelete(selectedScan)}
              >
                <Text style={styles.deleteText}>
                  Delete
                </Text>
              </TouchableOpacity>
            )}

            {/* Back Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedScan(null)}
            >
              <Text style={styles.closeText}>
                Back
              </Text>
            </TouchableOpacity>

          </View>

          {selectedScan && (() => {

            // Matching Snake Data
            const snake = getSnakeData(
              selectedScan.classification
            );

            return (
              <>

                {/* Full Size Image */}
                <Image
                  source={{ uri: selectedScan.imageUri }}
                  style={styles.fullImage}
                  resizeMode="contain"
                />

                {/* Scan Information */}
                <View style={styles.details}>

                  {/* Common Name and Venomous Status */}
                  <View style={styles.nameStatusRow}>

                    {/* Common Name */}
                    <Text style={styles.species}>
                      {snake?.commonName ??
                        selectedScan.classification.replace(/_/g, " ")}
                    </Text>

                    {/* Venomous Status */}
                    <Text
                      style={[
                        styles.status,
                        snake
                          ? snake.venomous
                            ? styles.venomous
                            : styles.nonvenomous
                          : styles.unknown,
                      ]}
                    >
                      {snake
                        ? snake.venomous
                          ? "Venomous"
                          : "Non-venomous"
                        : "Status Unknown"}
                    </Text>

                  </View>

                  {/* Scientific Name */}
                  {snake && (
                    <Text style={styles.scientificName}>
                      {snake.scientificName}
                    </Text>
                  )}

                  {/* Confidence */}
                  <Text style={styles.detailText}>
                    Confidence:{" "}
                    {(selectedScan.confidence * 100).toFixed(1)}%
                  </Text>

                </View>

              </>
            );
          })()}

        </SafeAreaView>
      </Modal>

    </View>
  );
}

// Style Sheet
// -------------------------------------------------------
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#131313",
    paddingTop: 48,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#ffffff",
    paddingHorizontal: 20,
    marginBottom: 20,
  },

  gallery: {
    paddingHorizontal: 2,
    paddingBottom: 20,
  },

  photoContainer: {
    width: "33.333%",
    aspectRatio: 1,
    padding: 2,
  },

  thumbnail: {
    width: "100%",
    height: "100%",
  },

  emptyText: {
    textAlign: "center",
    marginTop: 50,
    color: "#66756D",
    fontSize: 16,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: "#1a1a1a",
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    top: 16,
  },

  deleteTextButton: {
    paddingVertical: 4,
  },

  deleteText: {
    color: "#FF7777",
    fontSize: 17,
    fontWeight: "600",
  },

  closeButton: {
    paddingVertical: 4,
  },

  closeText: {
    color: "white",
    fontSize: 17,
  },

  fullImage: {
    flex: 1,
    width: "100%",
  },

  details: {
    backgroundColor: "#1a1a1a",
    padding: 24,
    paddingTop: 0,
    gap: 4,
    bottom: 16,
  },

  nameStatusRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },

  species: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
    flex: 1,
    flexShrink: 1,
  },

  scientificName: {
    color: "#cccccc",
    fontSize: 16,
    fontStyle: "italic",
  },

  status: {
    fontSize: 14,
    fontWeight: "bold",
    flexShrink: 0,
    textAlign: "right",
    marginTop: 5,
  },

  venomous: {
    color: "#FF7777",
    borderColor: "#FF7777",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexShrink: 0,
    fontSize: 12,

  },

  nonvenomous: {
    color: "#91D5A5",
    borderColor: "#91D5A5",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexShrink: 0,
    fontSize: 12,
  },

  unknown: {
    color: "#FFD580",
  },

  detailText: {
    color: "white",
    fontSize: 16,
  },

});
