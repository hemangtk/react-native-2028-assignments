import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// A simple information tab about the campus store.
export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>About CampusStore</Text>
        <Text style={styles.body}>
          CampusStore helps students browse everyday campus essentials: stationery, late-night
          snacks, study gear, bottles and hostel room basics.
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Pickup counter</Text>
          <Text style={styles.body}>Student Activity Centre, Ground Floor</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Counter timings</Text>
          <Text style={styles.body}>Monday to Saturday, 8:00 AM – 10:00 PM</Text>
        </View>

        <Text style={styles.note}>
          This app is a browsing catalogue only. There is no checkout or payment.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E3A8A',
    marginBottom: 10,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
  },
  infoCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  note: {
    marginTop: 24,
    fontSize: 13,
    color: '#64748B',
  },
});
