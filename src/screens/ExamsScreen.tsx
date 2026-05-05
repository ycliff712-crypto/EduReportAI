import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { SearchBar, StatusBadge } from '../components';
import { exams } from '../utils/mockData';
import { Exam } from '../types';

const ExamsScreen: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filters = ['all', 'upcoming', 'completed'];

  const filteredExams = exams.filter((e) => {
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.subject.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || e.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'upcoming': return 'warning';
      case 'ongoing': return 'info';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return 'check-circle';
      case 'upcoming': return 'clock-outline';
      case 'ongoing': return 'play-circle';
      default: return 'circle';
    }
  };

  const renderExam = ({ item }: { item: Exam }) => (
    <TouchableOpacity style={styles.examCard} activeOpacity={0.7}>
      <View style={styles.examHeader}>
        <View style={styles.examIconContainer}>
          <MaterialCommunityIcons
            name={getStatusIcon(item.status) as keyof typeof MaterialCommunityIcons.glyphMap}
            size={24}
            color={item.status === 'completed' ? Colors.success : item.status === 'upcoming' ? Colors.warning : Colors.info}
          />
        </View>
        <View style={styles.examInfo}>
          <Text style={styles.examName}>{item.name}</Text>
          <Text style={styles.examSubject}>{item.subject}</Text>
        </View>
        <StatusBadge
          status={item.status}
          variant={getStatusVariant(item.status) as 'success' | 'warning' | 'info' | 'danger' | 'default'}
        />
      </View>

      <View style={styles.examDetails}>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons name="calendar" size={16} color={Colors.textTertiary} />
          <Text style={styles.detailText}>{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
        </View>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons name="clock-outline" size={16} color={Colors.textTertiary} />
          <Text style={styles.detailText}>{item.duration}</Text>
        </View>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons name="file-document-outline" size={16} color={Colors.textTertiary} />
          <Text style={styles.detailText}>{item.totalMarks} marks</Text>
        </View>
      </View>

      <View style={styles.examFooter}>
        <View style={styles.footerLeft}>
          <MaterialCommunityIcons name="account-group-outline" size={16} color={Colors.textTertiary} />
          <Text style={styles.footerText}>{item.studentsCount} students • {item.grade}</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.textTertiary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Exams</Text>
        <TouchableOpacity style={styles.addButton}>
          <MaterialCommunityIcons name="plus" size={22} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search exams..."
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
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item}
        />
      </View>

      <FlatList
        data={filteredExams}
        renderItem={renderExam}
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
    paddingBottom: Spacing.sm,
  },
  filterList: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  filterTab: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterTabActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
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
  listContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  examCard: {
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
  examHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  examIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  examInfo: {
    flex: 1,
  },
  examName: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  examSubject: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  examDetails: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    justifyContent: 'space-between',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  examFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginLeft: 4,
  },
});

export default ExamsScreen;
