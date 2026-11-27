
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';

import { db, signInUser } from './firebase';

export default function App() {
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [maths, setMaths] = useState('');
  const [chemistry, setChemistry] = useState('');
  const [physics, setPhysics] = useState('');
  const [attendance, setAttendance] = useState('');

  const [students, setStudents] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let unsubscribe = null;
    let active = true;

    async function startApp() {
      try {
        const user = await signInUser();

        if (!active) return;

        setUserId(user.uid);

        const studentsRef = collection(
          db,
          'users',
          user.uid,
          'students'
        );

        unsubscribe = onSnapshot(
          studentsRef,
          (snapshot) => {
            const list = snapshot.docs.map((item) => ({
              id: item.id,
              ...item.data(),
            }));

            list.sort((a, b) => {
              const timeA = a.createdAt?.toMillis?.() || 0;
              const timeB = b.createdAt?.toMillis?.() || 0;
              return timeB - timeA;
            });

            setStudents(list);
            setLoading(false);
          },
          (error) => {
            console.error('Firestore read error:', error);
            Alert.alert('Database error', error.message);
            setLoading(false);
          }
        );
      } catch (error) {
        console.error('Firebase sign-in error:', error);
        Alert.alert('Connection error', error.message);
        setLoading(false);
      }
    }

    startApp();

    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  function isValidMark(value) {
    if (value.trim() === '') return false;

    const number = Number(value);

    return (
      Number.isFinite(number) &&
      number >= 0 &&
      number <= 100
    );
  }

  async function addStudent() {
    if (
      !studentName.trim() ||
      !studentClass.trim() ||
      !isValidMark(maths) ||
      !isValidMark(chemistry) ||
      !isValidMark(physics) ||
      !isValidMark(attendance)
    ) {
      Alert.alert(
        'Invalid details',
        'Enter the name, class, all three marks and attendance. Each number must be between 0 and 100.'
      );
      return;
    }

    if (!userId) {
      Alert.alert('Please wait', 'Firebase is still connecting.');
      return;
    }

    const mathsValue = Number(maths);
    const chemistryValue = Number(chemistry);
    const physicsValue = Number(physics);
    const attendanceValue = Number(attendance);

    const total =
      mathsValue + chemistryValue + physicsValue;

    const average = total / 3;

    const newStudent = {
      name: studentName.trim(),
      className: studentClass.trim(),
      maths: mathsValue,
      chemistry: chemistryValue,
      physics: physicsValue,
      total,
      average: Number(average.toFixed(2)),
      attendance: attendanceValue,
      createdAt: serverTimestamp(),
    };

    try {
      setSaving(true);

      await addDoc(
        collection(db, 'users', userId, 'students'),
        newStudent
      );

      setStudentName('');
      setStudentClass('');
      setMaths('');
      setChemistry('');
      setPhysics('');
      setAttendance('');

      Alert.alert('Success', 'Student added to Firebase!');
    } catch (error) {
      console.error('Add student error:', error);
      Alert.alert('Could not save student', error.message);
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(studentId) {
    Alert.alert(
      'Delete student',
      'Are you sure you want to delete this record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteStudent(studentId),
        },
      ]
    );
  }

  async function deleteStudent(studentId) {
    if (!userId) return;

    try {
      await deleteDoc(
        doc(db, 'users', userId, 'students', studentId)
      );

      Alert.alert('Deleted', 'Student record deleted.');
    } catch (error) {
      console.error('Delete error:', error);
      Alert.alert('Delete failed', error.message);
    }
  }

  function renderStudent({ item }) {
    return (
      <View style={styles.studentCard}>
        <Text style={styles.studentName}>{item.name}</Text>

        <Text style={styles.detail}>
          Class: {item.className}
        </Text>

        <View style={styles.marksBox}>
          <Text>Maths: {item.maths}</Text>
          <Text>Chemistry: {item.chemistry}</Text>
          <Text>Physics: {item.physics}</Text>
        </View>

        <Text style={styles.result}>
          Total Marks: {item.total} / 300
        </Text>

        <Text style={styles.result}>
          Average: {item.average}%
        </Text>

        <Text style={styles.result}>
          Attendance: {item.attendance}%
        </Text>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmDelete(item.id)}
        >
          <Text style={styles.buttonText}>Delete Student</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>Student Dictionary</Text>

      <Text style={styles.subtitle}>
        Student Records Management System
      </Text>

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>
          Add Student Details
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Student Name"
          value={studentName}
          onChangeText={setStudentName}
        />

        <TextInput
          style={styles.input}
          placeholder="Class"
          value={studentClass}
          onChangeText={setStudentClass}
        />

        <Text style={styles.label}>Marks (out of 100)</Text>

        <TextInput
          style={styles.input}
          placeholder="Maths Marks"
          keyboardType="decimal-pad"
          value={maths}
          onChangeText={setMaths}
        />

        <TextInput
          style={styles.input}
          placeholder="Chemistry Marks"
          keyboardType="decimal-pad"
          value={chemistry}
          onChangeText={setChemistry}
        />

        <TextInput
          style={styles.input}
          placeholder="Physics Marks"
          keyboardType="decimal-pad"
          value={physics}
          onChangeText={setPhysics}
        />

        <TextInput
          style={styles.input}
          placeholder="Attendance Percentage"
          keyboardType="decimal-pad"
          value={attendance}
          onChangeText={setAttendance}
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={addStudent}
          disabled={saving || !userId}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Add Student</Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Student Records</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" />
      ) : students.length === 0 ? (
        <Text style={styles.emptyText}>
          No students added yet.
        </Text>
      ) : (
        <FlatList
          data={students}
          renderItem={renderStudent}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
      )}

      <Text style={styles.footer}>
        Connected to Firebase Firestore
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  content: {
    padding: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1e3a8a',
  },
  subtitle: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 6,
    marginBottom: 22,
  },
  form: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 14,
  },
  label: {
    fontWeight: '600',
    marginBottom: 8,
    color: '#334155',
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  studentCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  studentName: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 8,
  },
  detail: {
    color: '#475569',
    marginBottom: 8,
  },
  marksBox: {
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 8,
    gap: 5,
    marginBottom: 10,
  },
  result: {
    fontWeight: '600',
    color: '#334155',
    marginBottom: 5,
  },
  deleteButton: {
    backgroundColor: '#dc2626',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    padding: 18,
  },
  footer: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 20,
  },
});
