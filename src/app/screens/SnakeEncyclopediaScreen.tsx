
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
  Image,
} from 'react-native';

// encyclopedia data .json
import snakeData from '../../../data/snakeData.json';

// Images for snakes
const snakeImages = {
  timberRat: require('../../../assets/snakes/timberRat.jpg'),
  easternRat: require('../../../assets/snakes/easternRat.jpg'),
  copperhead: require('../../../assets/snakes/copperhead.jpg'),
  cottonmouth: require('../../../assets/snakes/cottonmouth.jpg'),
  pigmyRat: require('../../../assets/snakes/pigmyRat.jpg'),
  coral: require('../../../assets/snakes/coral.jpg'),
  mid: require('../../../assets/snakes/mid.jpg'),
  king: require('../../../assets/snakes/king.jpg'),
  corn: require('../../../assets/snakes/corn.jpg'),
  plain: require('../../../assets/snakes/plain.jpg'),
  hog: require('../../../assets/snakes/hog.jpg'),
  milk: require('../../../assets/snakes/milk.jpg'),
};

export default function SnakeEncyclopediaScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSnake, setSelectedSnake] = useState(null);

  // Search Filter by attributes
  const filteredSnakes = snakeData.filter((snake) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    const venomText = snake.venomous
      ? 'venomous'
      : 'non-venomous harmless';

    return (
      snake.commonName.toLowerCase().includes(query) ||
      snake.scientificName.toLowerCase().includes(query) ||
      snake.conservationStatus.toLowerCase().includes(query) ||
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
        <Text style={styles.nonVenomBadgeText}>
          NON-VENOMOUS
        </Text>
      </View>
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setSelectedSnake(item)}
      activeOpacity={0.7}
    >
      {/* Thumbnails */}
      {item.imageKey && snakeImages[item.imageKey] && (
        <Image
          source={snakeImages[item.imageKey]}
          style={styles.cardThumbnail}
          resizeMode="cover"
        />
      )}

      {/* Text Container */}
      <View style={styles.cardBody}>
        <View style={styles.badgeContainer}>
          <Text style={styles.statusText}>
            {item.conservationStatus}
          </Text>

          {renderVenomBadge(item.venomous)}
        </View>

        <Text style={styles.cardTitle}>
          {item.commonName}
        </Text>

        <Text style={styles.scientificName}>
          {item.scientificName}
        </Text>

        <Text style={styles.cardSummary} numberOfLines={2}>
          {item.summary}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Snake Encyclopedia
        </Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search species, scientific name, or venom..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Snake list */}
      <FlatList
        data={filteredSnakes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No matching snakes found.
          </Text>
        }
      />

      {/* Full species details */}
      <Modal
        visible={selectedSnake !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedSnake(null)}
      >
        {selectedSnake && (
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setSelectedSnake(null)}
              >
                <Text style={styles.closeButton}>
                  Close
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalContent}>
              {/* Full Photo */}
              {selectedSnake.imageKey &&
                snakeImages[selectedSnake.imageKey] && (
                  <Image
                    source={snakeImages[selectedSnake.imageKey]}
                    style={styles.modalImage}
                    resizeMode="cover"
                  />
                )}

              {/* Conservation and Venom Badges */}
              <View style={styles.badgeContainer}>
                <Text style={styles.statusText}>
                  Status: {selectedSnake.conservationStatus}
                </Text>

                {renderVenomBadge(selectedSnake.venomous)}
              </View>

              <Text style={styles.modalTitle}>
                {selectedSnake.commonName}
              </Text>

              <Text style={styles.modalScientificName}>
                {selectedSnake.scientificName}
              </Text>

              <Text style={styles.modalSummary}>
                {selectedSnake.summary}
              </Text>

              <View style={styles.divider} />

              <Text style={styles.modalDetails}>
                {selectedSnake.details}
              </Text>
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
    paddingTop: 48,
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
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },

  cardThumbnail: {
    width: 90,
    height: 90,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    marginRight: 12,
  },

  cardBody: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },

  // Updated badge layout
  badgeContainer: {
    flexDirection: 'column',
    alignItems: 'stretch',
    marginBottom: 6,
  },

  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  venomBadge: {
    backgroundColor: '#FCE8D8',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
    alignSelf: 'flex-start',
  },

  venomBadgeText: {
    color: '#5C3419',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  nonVenomBadge: {
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
    alignSelf: 'flex-start',
  },

  nonVenomBadgeText: {
    color: '#1E6F3D',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },

  scientificName: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#4B5563',
    marginBottom: 4,
  },

  cardSummary: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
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

  modalImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    marginBottom: 16,
  },

  modalTitle: {
    fontSize: 26,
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
