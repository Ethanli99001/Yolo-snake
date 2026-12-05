
// Imports
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  detectObjects,
  type Detection,
} from "../../utils/yolo";

import { ScanManager } from "../../utils/ScanManager";
import snakeData from '../../../data/snakeData.json';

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

// Default Function
export default function CameraScreen() {

  // Variables
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<"front" | "back">("back");
  const camera = useRef<CameraView>(null);

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Photo Function
  async function takePhoto() {
    if (!camera.current || loading) return;

    setLoading(true);
    setError(null);
    setDetections([]);

    try {
      const photo = await camera.current.takePictureAsync({
        quality: 0.9,
      });

      if (!photo?.uri) {
        throw new Error("Failed to capture photo.");
      }

      setPhotoUri(photo.uri);

      const results = await detectObjects(photo.uri);
      setDetections(results);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Inference failed."
      );
    } finally {
      setLoading(false);
    }
  }

  // Select an image from the phone's gallery
  async function pickImage() {
    if (loading) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.9,
        allowsMultipleSelection: false,
      });

      // Return if the user cancels
      if (result.canceled) return;

      setLoading(true);
      setError(null);
      setDetections([]);

      // Convert selected image to JPEG
      const image = await ImageManipulator.manipulateAsync(
        result.assets[0].uri,
        [],
        {
          compress: 0.9,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      // Display the selected image
      setPhotoUri(image.uri);

      // Run YOLO on the selected image
      const results = await detectObjects(image.uri);
      setDetections(results);

    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Image selection failed."
      );
    } finally {
      setLoading(false);
    }
  }

  // Save identified object to Gallery
  async function saveCurrentScan() {
    if (!photoUri || detections.length === 0) {
      return;
    }

    // Get the detection with the highest confidence
    const bestDetection = detections.reduce(
      (best, current) =>
        current.confidence > best.confidence
          ? current
          : best
    );

    try {
      await ScanManager.saveScan(
        photoUri,
        bestDetection.label,
        bestDetection.confidence,
        null
      );

      Alert.alert(
        "Scan Saved",
        "The scan has been saved to your Gallery."
      );
    } catch (error) {
      Alert.alert(
        "Save Failed",
        "Unable to save the scan."
      );
    }
  }

  // Retake Photo Function
  function retakePhoto() {
    setPhotoUri(null);
    setDetections([]);
    setError(null);
  }

  // Permission Check (Camera)
  if (!permission) {
    return <View style={styles.container} />;
  }

  // Permission Check (Camera)
  if (!permission.granted) {
    return (
      <View style={styles.permission}>
        <Text>Camera permission is required.</Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text style={styles.buttonText}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Camera View || Result View & Controls
  return (
    <View style={styles.container}>
      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      ) : (
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing={facing}
        />
      )}

      {/* Controls */}
      <View style={styles.controls}>
        {!photoUri ? (
          <>
            {/* Flip Camera Button */}
            <TouchableOpacity
              style={styles.sideButton}
              disabled={loading}
              onPress={() =>
                setFacing((current) =>
                  current === "back" ? "front" : "back"
                )
              }
            >
              <Image
                source={require('@/assets/images/rotate.png')}
                style={styles.icon}
                resizeMode="contain"
              />
            </TouchableOpacity>

            {/* Shutter Button */}
            <TouchableOpacity
              style={styles.shutterOuter}
              onPress={takePhoto}
              disabled={loading}
            >
              <View style={styles.shutterInner} />
            </TouchableOpacity>

            {/* Gallery Button */}
            <TouchableOpacity
              style={styles.sideButton}
              onPress={pickImage}
              disabled={loading}
            >
              <Image
                source={require('@/assets/images/imageicon2.png')}
                style={styles.galleryIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </>
        ) : (
          // Return Home Button (IN RESULT PAGE)
          <TouchableOpacity
            style={styles.retakeButton}
            onPress={retakePhoto}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Return</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Loading Result || Result */}
      {(loading || detections.length > 0 || error) && (
        <View style={styles.resultPanel}>
          {loading ? (
            <>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={styles.resultText}>
                Running YOLO26
              </Text>
            </>
          ) : error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : detections.length === 0 ? (
            <Text style={styles.resultText}>
              No objects detected above the confidence threshold.
            </Text>
          ) : (
            <>
              {/* Detection Results Heading */}
              <View style={styles.headingRow}>
                <Text style={styles.heading}>
                  Detection Results:
                </Text>
              </View>

              {/* Detection Information */}
              {detections.slice(0, 5).map((item, index) => {
                const snake = getSnakeData(item.label);

                return (
                  <View
                    key={`${item.classId}-${index}`}
                    style={styles.snakeResult}
                  >
                    {/* Common Name and Venom Status */}
                    <View style={styles.snakeNameRow}>
                      <Text style={styles.snakeName}>
                        {snake?.commonName ??
                          item.label.replace(/_/g, " ")}
                      </Text>

                      <Text
                        style={[
                          styles.venomStatus,
                          {
                            color: snake
                              ? snake.venomous
                                ? "#ff8a8a"
                                : "#8affaa"
                              : "#cccccc",
                            borderColor: snake
                              ? snake.venomous
                                ? "#ff8a8a"
                                : "#8affa9"
                              : "#cccccc",
                          },
                        ]}
                      >
                        {snake
                          ? snake.venomous
                            ? "Venomous"
                            : "Non-venomous"
                          : "Unknown"}
                      </Text>
                    </View>

                    {/* Scientific Name */}
                    {snake && (
                      <Text style={styles.scientificName}>
                        {snake.scientificName}
                      </Text>
                    )}

                    {/* Confidence Score */}
                    <Text style={styles.confidenceText}>
                      Confidence: {(item.confidence * 100).toFixed(1)}%
                    </Text>
                  </View>
                );
              })}

              {/* Save Scan Button */}
              <TouchableOpacity
                style={styles.saveButton}
                onPress={saveCurrentScan}
              >
                <Text style={styles.buttonText}>
                  Save Scan
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </View>
  );
}

// Style Sheet
// --------------------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  permission: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  controls: {
    position: "absolute",
    bottom: 4,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  shutterOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 5,
    borderColor: "white",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  shutterInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "white",
  },
  sideButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
    marginLeft: 8,
  },
  icon: {
    width: 32,
    height: 32,
    transform: [{ rotate: '45deg' }],
    tintColor: "#ffffffc1",
  },
  galleryIcon: {
    width: 32,
    height: 32,
    tintColor: "#ffffffc1",
  },
  retakeButton: {
    backgroundColor: "#1f1f1f",
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginBottom: 32,
  },
  resultPanel: {
    position: "absolute",
    top: 55,
    left: 16,
    right: 16,
    backgroundColor: "rgb(0, 0, 0)",
    borderRadius: 8,
    padding: 16,
    gap: 8,
  },
  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heading: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  resultText: {
    color: "white",
    fontSize: 16,
  },
  errorText: {
    color: "#ff8a8a",
    fontSize: 14,
  },
  buttonText: {
    color: "#fbfcfc",
    fontSize: 18,
  },
  saveButton: {
    backgroundColor: "#1a1a1a",
    borderRadius: 8,
    padding: 11,
    alignItems: "center",
    marginTop: 2,
  },
  snakeResult: {
    marginTop: 8,
    marginBottom: 4,
    paddingBottom: 4,
    width: "100%",
  },
  snakeNameRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "100%",
    flexWrap: "nowrap",
    gap: 8,
  },
  snakeName: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
    flex: 1,
    flexShrink: 1,
  },
  venomStatus: {
    fontSize: 12,
    fontWeight: "bold",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexShrink: 0,
  },
  scientificName: {
    color: "#cccccc",
    fontSize: 15,
    fontStyle: "italic",
    marginTop: 3,
  },
  confidenceText: {
    color: "white",
    fontSize: 15,
    marginTop: 5,
  },
});
