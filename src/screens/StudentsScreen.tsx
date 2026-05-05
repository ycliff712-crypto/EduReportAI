import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { SearchBar, Avatar, StatusBadge, ProgressBar } from '../components';
import { students } from '../utils/mockData';
import { Student } from '../types';

const StudentsScreen: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filters = ['all', 'SS 3', 'SS 2', 'SS 1', 'JS 3'];

  const filteredStudents = students.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || s.grade === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const renderStudent = ({ item }: { item: Student }) => (
    <TouchableOpacity style={styles.studentCard} activeOpacity={0.7}>
      <View style={styles.studentHeader}>
        <Avatar name={item.name} size={48} />
        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>{item.name}</Text>
          <Text style={styles.studentMeta}>
            {item.rollNumber} • {item.grade} {item.section}
          </Text>
        </View>
        <StatusBadge status={item.status} variant={item.status === 'active' ? 'success' : 'danger'} />
      </View>

      <View style={styles.studentStats}>
        <View style={styles.statItem}>
          <View style={styles.statIconContainer}>
            <MaterialCommunityIcons name="chart-arc" size={16} color="#3B82F6" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Avg Score</Text>
            <Text style={styles.statValue}>{item.averageScore}%</Text>
          </View>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <View style={styles.statIconContainer}>
            <MaterialCommunityIcons name="calendar-check" size={16} color="#10B981" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Attendance</Text>
            <Text style={styles.statValue}>{item.attendance}%</Text>
          </View>
        </View>
      </View>

      <ProgressBar
        value={item.averageScore}
        color={item.averageScore >= 80 ? Colors.success : item.averageScore >= 60 ? Colors.warning : Colors.danger}
        height={4}
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Students</Text>
        <TouchableOpacity style={styles.addButton}>
          <MaterialCommunityIcons name="plus" size={22} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search students..."
        onFilter={() => {}}
      />

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterTab, selectedFilter === item && styles.filterTabActive]}
              onPress={() => setSelectedFilter(item)}
            >
              <Text
                style={[styles.filterText, selectedFilter === item && styles.filterTextActive]}
              >
                {item === 'all' ? 'All' : item}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item}
        />
      </View>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>
          {filteredStudents.length} student{filteredStudents.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <FlatList
        data={filteredStudents}
        renderItem={renderStudent}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: 56,
    paddingBottom: Spacing.base,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    backgroundColor: Colors.white,
    paddingBottom: Spacing.md,
  },
  filterList: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  filterTab: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceVariant,
  },
  filterTabActive: {
    backgroundColor: Colors.accent,
  },
  filterText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  summaryRow: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  summaryText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  studentCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  studentInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  studentName: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  studentMeta: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  studentStats: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  statItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  statContent: {
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textTertiary,
    fontSize: 10,
  },
  statValue: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
});

export default StudentsScreen;
