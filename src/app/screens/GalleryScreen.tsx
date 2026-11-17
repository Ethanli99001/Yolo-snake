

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

import {
  ScanManager,
  type SavedScan,
} from "../../utils/ScanManager";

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
        <View style={styles.modalContainer}>

          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedScan(null)}
          >
            <Text style={styles.closeText}>
              Done
            </Text>
          </TouchableOpacity>

          {selectedScan && (
            <>

              {/* Full Size Image */}
              <Image
                source={{ uri: selectedScan.imageUri }}
                style={styles.fullImage}
                resizeMode="contain"
              />

              {/* Scan Information */}
              <View style={styles.details}>

                {/* Snake Species */}
                <Text style={styles.species}>
                  {selectedScan.classification.replace(
                    /_/g,
                    " "
                  )}
                </Text>

                {/* Confidence */}
                <Text style={styles.detailText}>
                  Confidence:{" "}
                  {(selectedScan.confidence * 100).toFixed(1)}%
                </Text>

                {/* Venomous Status */}
                <Text
                  style={[
                    styles.status,
                    selectedScan.venomous === true
                      ? styles.venomous
                      : selectedScan.venomous === false
                        ? styles.nonvenomous
                        : styles.unknown,
                  ]}
                >
                  {selectedScan.venomous === true
                    ? "Venomous"
                    : selectedScan.venomous === false
                      ? "Nonvenomous"
                      : "Venomous Status Unknown"}
                </Text>

                {/* Delete Button */}
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => confirmDelete(selectedScan)}
                >
                  <Text style={styles.deleteText}>
                    Delete Scan
                  </Text>
                </TouchableOpacity>

              </View>
            </>
          )}

        </View>
      </Modal>

    </View>
  );
}

// Style Sheet
// -------------------------------------------------------
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F6F7F4",
    paddingTop: 60,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1B3028",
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
    padding: 1.5,
  },

  thumbnail: {
    width: "100%",
    height: "100%",
    backgroundColor: "#E2E6E1",
  },

  emptyText: {
    textAlign: "center",
    marginTop: 50,
    color: "#66756D",
    fontSize: 16,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: "#101510",
    paddingTop: 55,
  },

  closeButton: {
    alignSelf: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 12,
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
    backgroundColor: "#1B3028",
    padding: 24,
    gap: 12,
  },

  species: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
  },

  detailText: {
    color: "white",
    fontSize: 16,
  },

  status: {
    fontSize: 16,
    fontWeight: "bold",
  },

  venomous: {
    color: "#FF7777",
  },

  nonvenomous: {
    color: "#91D5A5",
  },

  unknown: {
    color: "#FFD580",
  },

  deleteButton: {
    backgroundColor: "#9B3434",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },

  deleteText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },

});
