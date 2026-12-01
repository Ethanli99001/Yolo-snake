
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
  getVenomousStatus,
  type Detection,
} from "../../utils/yolo";

import { ScanManager } from "../../utils/ScanManager";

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

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Photo Function
  async function takePhoto() {
    if (!camera.current || loading) return;

    setLoading(true);
    setError(null);
    setDetections([]);
    setSaved(false);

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
  if (loading || saving) return;

  try {
    // Open the phone's image gallery
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.9,
      allowsMultipleSelection: false,
    });

    // Return if the user cancels
    if (result.canceled) return;

    const selectedImage = result.assets[0];

    // Reset previous results
    setLoading(true);
    setError(null);
    setDetections([]);
    setSaved(false);

    // Convert selected image to JPEG
    const image = await ImageManipulator.manipulateAsync(
      selectedImage.uri,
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

  // Save identified snake to Gallery
async function saveCurrentScan() {
  if (!photoUri || detections.length === 0 || saving || saved) {
    return;
  }

  setSaving(true);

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
      getVenomousStatus(
        bestDetection.label,
        bestDetection.confidence
        )
    );

    setSaved(true);

    Alert.alert(
      "Scan Saved",
      "The scan has been saved to your Gallery."
    );
  } catch (error) {
    Alert.alert(
      "Save Failed",
      "Unable to save the scan."
    );
  }finally {
    setSaving(false);
  }
}

  // Retake Photo Function
  function retakePhoto() {
    if (saving) return;
    setPhotoUri(null);
    setDetections([]);
    setError(null);
    setSaved(false);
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

  // (Camera View || Result View) & (Controls)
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
              disabled={loading || saving}
            >
            <Image
              source={require('@/assets/images/photolibrary.png')}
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
            disabled={loading || saving}
          >
            <Text style={styles.buttonText}>  Return  </Text>
          </TouchableOpacity>
        )}
      </View>
      
      {/* Loading Result || Result */}
      {(loading || photoUri || error) && (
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
              <Text style={styles.heading}>Detection results</Text>

    {detections.slice(0, 5).map((item, index) => (
      <Text
        key={`${item.classId}-${index}`}
        style={styles.resultText}
      >
        {item.label}: {(item.confidence * 100).toFixed(1)}%
        {"\n"}
        {getVenomousStatus(item.label, item.confidence) === true
          ? "Predicted Venomous"
          : "Venomous Status Unknown"}
      </Text>
    ))}

    {/*Save Scan Button */}
    <TouchableOpacity
      style={styles.saveButton}
      onPress={saveCurrentScan}
      disabled={saving || saved}
    >
      <Text style={styles.buttonText}>
        {saving ? "Saving..." : saved ? "Saved!" : "Save Scan"}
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
    bottom: 24,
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
    tintColor: "#ffffffc1"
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
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    borderRadius: 8,
    padding: 16,
    gap: 8,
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
  backgroundColor: "#1B3028",
  borderRadius: 8,
  padding: 14,
  alignItems: "center",
  marginTop: 12,
},
});