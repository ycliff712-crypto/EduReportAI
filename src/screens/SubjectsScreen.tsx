import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { SearchBar } from '../components';
import { subjects } from '../utils/mockData';
import { Subject } from '../types';

const SubjectsScreen: React.FC = () => {
  const [search, setSearch] = useState('');

  const filteredSubjects = subjects.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.code.toLowerCase().includes(search.toLowerCase())
  );

  const renderSubject = ({ item }: { item: Subject }) => (
    <TouchableOpacity style={styles.subjectCard} activeOpacity={0.7}>
      <View style={styles.cardLeft}>
        <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
          <MaterialCommunityIcons
            name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap}
            size={24}
            color={item.color}
          />
        </View>
        <View style={styles.subjectInfo}>
          <Text style={styles.subjectName}>{item.name}</Text>
          <Text style={styles.subjectCode}>{item.code}</Text>
          <View style={styles.teacherRow}>
            <MaterialCommunityIcons name="account" size={14} color={Colors.textTertiary} />
            <Text style={styles.teacherName}>{item.teacher}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardRight}>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="account-group-outline" size={16} color={Colors.textTertiary} />
          <Text style={styles.metaText}>{item.studentsCount}</Text>
        </View>
        <View style={[styles.gradeBadge, { backgroundColor: item.color + '15' }]}>
          <Text style={[styles.gradeText, { color: item.color }]}>{item.grade}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Subjects</Text>
        <TouchableOpacity style={styles.addButton}>
          <MaterialCommunityIcons name="plus" size={22} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search subjects..."
      />

      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>
          {filteredSubjects.length} subject{filteredSubjects.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <FlatList
        data={filteredSubjects}
        renderItem={renderSubject}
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
  subjectCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subjectInfo: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  subjectName: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  subjectCode: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  teacherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  teacherName: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  metaText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginLeft: 4,
    fontWeight: '600',
  },
  gradeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  gradeText: {
    ...Typography.caption,
    fontWeight: '600',
  },
});

export default SubjectsScreen;
