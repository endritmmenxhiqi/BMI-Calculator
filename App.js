import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getBMICategory = (bmi) => {
  const bmiValue = parseFloat(bmi);
  if (bmiValue < 18.5) return 'Underweight';
  if (bmiValue < 25) return 'Normal Weight';
  if (bmiValue < 30) return 'Overweight';
  return 'Obese';
};

const getBMIColor = (bmi) => {
  const bmiValue = parseFloat(bmi);
  if (bmiValue < 18.5) return '#81D4FA';
  if (bmiValue < 25) return '#66BB6A';
  if (bmiValue < 30) return '#FFB74D';
  return '#EF5350';
};

export default function App() {
  const [isMetric, setIsMetric] = useState(true);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmi, setBmi] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem('bmiHistory');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.log('Error loading history', error);
    }
  };

  const saveToHistory = async (newEntry) => {
    try {
      const updatedHistory = [newEntry, ...history].slice(0, 10);
      setHistory(updatedHistory);
      await AsyncStorage.setItem('bmiHistory', JSON.stringify(updatedHistory));
    } catch (error) {
      console.log('Error saving history', error);
    }
  };

  const clearHistory = async () => {
    await AsyncStorage.removeItem('bmiHistory');
    setHistory([]);
  };

  const calculateBMI = () => {
    if (!height || !weight) {
      alert('Please enter both height and weight');
      return;
    }

    let bmiValue;
    if (isMetric) {
      const heightInM = height / 100;
      bmiValue = weight / (heightInM * heightInM);
    } else {
      // Konvertimi për Imperial: height në feet -> meter, weight në lb -> kg
      const heightInMeters = height * 0.3048;
      const weightInKg = weight * 0.453592;
      bmiValue = weightInKg / (heightInMeters * heightInMeters);
    }

    const bmiFormatted = bmiValue.toFixed(1);
    setBmi(bmiFormatted);

    const category = getBMICategory(bmiFormatted);
    const date = new Date().toLocaleString();

    const entry = {
      id: Date.now().toString(),
      bmi: bmiFormatted,
      category,
      unit: isMetric ? 'Metric' : 'Imperial',
      date,
    };

    saveToHistory(entry);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>BMI Calculator</Text>

      {/* Unit Toggle Buttons */}
      <View style={styles.switchContainer}>
        <TouchableOpacity
          style={[styles.unitButton, isMetric && styles.unitButtonActive]}
          onPress={() => setIsMetric(true)}
        >
          <Text style={[styles.unitButtonText, isMetric && styles.unitButtonTextActive]}>
            Metric
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.unitButton, !isMetric && styles.unitButtonActive]}
          onPress={() => setIsMetric(false)}
        >
          <Text style={[styles.unitButtonText, !isMetric && styles.unitButtonTextActive]}>
            Imperial
          </Text>
        </TouchableOpacity>
      </View>

      {/* Inputs */}
      {isMetric ? (
        <>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Height (cm)</Text>
            <TextInput
              style={styles.input}
              value={height}
              onChangeText={setHeight}
              placeholder="Enter Height"
              keyboardType="numeric"
              maxLength={3}
              placeholderTextColor="#BDBDBD"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Weight (kg)</Text>
            <TextInput
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              placeholder="Enter Weight"
              keyboardType="numeric"
              maxLength={3}
              placeholderTextColor="#BDBDBD"
            />
          </View>
        </>
      ) : (
        <>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Height (ft)</Text>
            <TextInput
              style={styles.input}
              value={height}
              onChangeText={setHeight}
              placeholder="Enter Height in feet"
              keyboardType="numeric"
              maxLength={3}
              placeholderTextColor="#BDBDBD"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Weight (lb)</Text>
            <TextInput
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              placeholder="Enter Weight in pounds"
              keyboardType="numeric"
              maxLength={3}
              placeholderTextColor="#BDBDBD"
            />
          </View>
        </>
      )}

      <TouchableOpacity style={styles.button} onPress={calculateBMI}>
        <Text style={{ fontWeight: 'bold', color: '#fff', fontSize: 16 }}>Calculate BMI</Text>
      </TouchableOpacity>

      {bmi ? (
        <View style={styles.resultContainer}>
          <Text style={styles.resultLabel}>Your BMI:</Text>
          <Text style={styles.resultValue}>{bmi}</Text>
          <View style={[styles.categoryBadge, { backgroundColor: getBMIColor(bmi) }]}>
            <Text style={styles.categoryText}>{getBMICategory(bmi)}</Text>
          </View>
        </View>
      ) : null}

      {/* History */}
      <View style={styles.historyContainer}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
          <Text style={styles.historyTitle}>History</Text>
          {history.length > 0 && (
            <TouchableOpacity onPress={clearHistory}>
              <Text style={{ color: '#EF5350', fontWeight: 'bold' }}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        {history.length === 0 ? (
          <Text style={{ color: '#999', marginTop: 10 }}>No history yet</Text>
        ) : (
          <FlatList
            style={{ marginTop: 10 }}
            data={history}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.historyItem}>
                <Text style={{ fontWeight: 'bold', color: '#F57C00' }}>
                  {item.bmi} ({item.category})
                </Text>
                <Text style={{ fontSize: 12, color: '#777' }}>
                  {item.unit} | {item.date}
                </Text>
              </View>
            )}
          />
        )}
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF3E0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#F57C00',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    width: '100%',
    justifyContent: 'center',
  },
  unitButton: {
    flex: 1,
    backgroundColor: '#FFE0B2',
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  unitButtonActive: {
    backgroundColor: '#FFA726',
    elevation: 3,
  },
  unitButtonText: {
    color: '#F57C00',
    fontWeight: '600',
    fontSize: 16,
  },
  unitButtonTextActive: {
    color: '#fff',
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#F57C00',
    marginLeft: 15,
  },
  inputContainer: {
    marginBottom: 20,
    width: '100%',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FFB74D',
    borderRadius: 50,
    padding: 15,
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  button: {
    backgroundColor: '#FFA726',
    padding: 18,
    borderRadius: 50,
    alignItems: 'center',
    marginTop: 10,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 2,
  },
  resultContainer: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 30,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultLabel: {
    fontSize: 18,
    color: '#757575',
    marginBottom: 10,
  },
  resultValue: {
    fontSize: 50,
    fontWeight: 'bold',
    color: '#F57C00',
  },
  categoryBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginTop: 15,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  historyContainer: {
    marginTop: 30,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 15,
    width: '100%',
    elevation: 2,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F57C00',
  },
  historyItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
});
