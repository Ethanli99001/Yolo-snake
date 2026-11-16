import { useState } from 'react';
import {
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// Adjust path if your screen is nested in a subfolder (e.g., '../data/snakeData.json')
import snakeData from '../../../data/snakeData.json';

export default function SnakeEncyclopediaScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSnake, setSelectedSnake] = useState(null);

  // Filter by common name, scientific name, family, or "venomous"
  const filteredSnakes = snakeData.filter((snake) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    const venomText = snake.venomous ? 'venomous' : 'non-venomous harmless';
    return (
      snake.commonName.toLowerCase().includes(query) ||
      snake.scientificName.toLowerCase().includes(query) ||
      snake.family.toLowerCase().includes(query) ||
      venomText.includes(query)
    );
  });

  const renderVenomBadge = (isVenomous) => {
    if (isVenomous) {
      return (
        <View style={styles.venomBadge}>
          <Text style={styles.venomBadgeText}>VENOMOUS</Text>
        </View>
      );
    }
    return (
      <View style={styles.nonVenomBadge}>
        <Text style={styles.nonVenomBadgeText}>NON-VENOMOUS</Text>
      </View>
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setSelectedSnake(item)}
      activeOpacity={0.7}
    >
      {/* Top Row: Family & Venom Tag */}
      <View style={styles.badgeRow}>
        <Text style={styles.familyText}>{item.family}</Text>
        {renderVenomBadge(item.venomous)}
      </View>

      {/* Common & Scientific Names */}
      <Text style={styles.cardTitle}>{item.commonName}</Text>
      <Text style={styles.scientificName}>{item.scientificName}</Text>

      {/* Short Summary */}
      <Text style={styles.cardSummary}>{item.summary}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Snake Encyclopedia</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search species, scientific name, or venom..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Snake Listings */}
      <FlatList
        data={filteredSnakes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No matching snakes found.</Text>
        }
      />

      {/* Full Species Detail Modal */}
      <Modal
        visible={selectedSnake !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedSnake(null)}
      >
        {selectedSnake && (
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setSelectedSnake(null)}>
                <Text style={styles.closeButton}>Close</Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalContent}>
              <View style={styles.badgeRow}>
                <Text style={styles.familyText}>
                  Family: {selectedSnake.family}
                </Text>
                {renderVenomBadge(selectedSnake.venomous)}
              </View>

              <Text style={styles.modalTitle}>{selectedSnake.commonName}</Text>
              <Text style={styles.modalScientificName}>
                {selectedSnake.scientificName}
              </Text>

              <Text style={styles.modalSummary}>{selectedSnake.summary}</Text>
              <View style={styles.divider} />
              <Text style={styles.modalDetails}>{selectedSnake.details}</Text>
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F8',
  },
  header: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E1E4E8',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: '#F0F2F5',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    fontSize: 15,
    color: '#1A1A1A',
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  familyText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  venomBadge: {
    backgroundColor: '#FCE8D8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  venomBadgeText: {
    color: '#5C3419',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  nonVenomBadge: {
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  nonVenomBadgeText: {
    color: '#1E6F3D',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  scientificName: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#4B5563',
    marginBottom: 8,
  },
  cardSummary: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6B7280',
    marginTop: 40,
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    padding: 16,
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  closeButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563EB',
  },
  modalContent: {
    padding: 20,
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  modalScientificName: {
    fontSize: 17,
    fontStyle: 'italic',
    color: '#4B5563',
    marginBottom: 14,
  },
  modalSummary: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 23,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 18,
  },
  modalDetails: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 26,
  },
});
