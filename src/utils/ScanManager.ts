
import * as FileSystem from "expo-file-system/legacy";

// Information stored for each scan
export type SavedScan = {
  id: string;
  imageUri: string;
  classification: string;
  confidence: number;
  scannedAt: string;
  venomous: boolean | null;
};

export class ScanManager {
  private static scansDirectory =
    FileSystem.documentDirectory + "scans/";

  // Save a new scan
  static async saveScan(
    imageUri: string,
    classification: string,
    confidence: number,
    venomous: boolean | null = null
  ): Promise<SavedScan> {
    if (!imageUri) {
      throw new Error("An image is required.");
    }

    if (
      !Number.isFinite(confidence) ||
      confidence < 0 ||
      confidence > 1
    ) {
      throw new Error("Confidence must be between 0 and 1.");
    }

    await FileSystem.makeDirectoryAsync(
      this.scansDirectory,
      { intermediates: true }
    );

    const id =
      "scan" +
      Date.now() +
      "_" +
      Math.random().toString(36).slice(2, 8);

    const scanDirectory =
      this.scansDirectory + id + "/";

    await FileSystem.makeDirectoryAsync(
      scanDirectory,
      { intermediates: true }
    );

    const imagePath = scanDirectory + "image.jpg";
    const infoPath = scanDirectory + "info.txt";

    const scan: SavedScan = {
      id,
      imageUri: imagePath,
      classification,
      confidence,
      scannedAt: new Date().toISOString(),
      venomous,
    };

    try {
      await FileSystem.copyAsync({
        from: imageUri,
        to: imagePath,
      });

      await FileSystem.writeAsStringAsync(
        infoPath,
        JSON.stringify({
          classification,
          confidence,
          scannedAt: scan.scannedAt,
          venomous,
        })
      );

      return scan;
    } catch (error) {
      await FileSystem.deleteAsync(scanDirectory, {
        idempotent: true,
      });
      throw error;
    }
  }

  // Load saved scans
  static async loadScans(): Promise<SavedScan[]> {
    const directoryInfo = await FileSystem.getInfoAsync(
      this.scansDirectory
    );

    if (!directoryInfo.exists) {
      return [];
    }

    const folders = await FileSystem.readDirectoryAsync(
      this.scansDirectory
    );

    const scans: SavedScan[] = [];

    for (const id of folders) {
      if (!/^scan[a-zA-Z0-9_-]+$/.test(id)) continue;

      const scanDirectory =
        this.scansDirectory + id + "/";

      const imageUri = scanDirectory + "image.jpg";
      const infoPath = scanDirectory + "info.txt";

      try {
        const [imageInfo, infoFile] = await Promise.all([
          FileSystem.getInfoAsync(imageUri),
          FileSystem.getInfoAsync(infoPath),
        ]);

        if (!imageInfo.exists || !infoFile.exists) {
          continue;
        }

        const text =
          await FileSystem.readAsStringAsync(infoPath);

        const info = JSON.parse(text);

        scans.push({
          id,
          imageUri,
          classification: info.classification,
          confidence: info.confidence,
          scannedAt: info.scannedAt,
          venomous:
            typeof info.venomous === "boolean"
              ? info.venomous
              : null,
        });
      } catch (error) {
        console.warn("Unable to load scan:", id, error);
      }
    }

    scans.sort((a, b) =>
      b.scannedAt.localeCompare(a.scannedAt)
    );

    return scans;
  }

  // Delete saved scan
  static async deleteScan(id: string): Promise<void> {
    if (!/^scan[a-zA-Z0-9_-]+$/.test(id)) {
      throw new Error("Invalid scan ID.");
    }

    await FileSystem.deleteAsync(
      this.scansDirectory + id + "/",
      { idempotent: true }
    );
  }
}
