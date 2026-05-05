import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { SearchBar, Avatar, ProgressBar } from '../components';
import { results } from '../utils/mockData';
import { Result } from '../types';

const ResultsScreen: React.FC = () => {
  const [search, setSearch] = useState('');

  const filteredResults = results.filter((r) =>
    r.studentName.toLowerCase().includes(search.toLowerCase()) ||
    r.examName.toLowerCase().includes(search.toLowerCase()) ||
    r.subject.toLowerCase().includes(search.toLowerCase())
  );

  const getGradeColor = (grade: string): string => {
    if (grade.startsWith('A')) return Colors.success;
    if (grade.startsWith('B')) return Colors.accent;
    if (grade.startsWith('C')) return Colors.warning;
    return Colors.danger;
  };

  const renderResult = ({ item }: { item: Result }) => (
    <TouchableOpacity style={styles.resultCard} activeOpacity={0.7}>
      <View style={styles.resultHeader}>
        <Avatar name={item.studentName} size={44} />
        <View style={styles.resultInfo}>
          <Text style={styles.studentName}>{item.studentName}</Text>
          <Text style={styles.examName}>{item.examName}</Text>
        </View>
        <View style={[styles.gradeBadge, { backgroundColor: getGradeColor(item.grade) }]}>
          <Text style={styles.gradeText}>{item.grade}</Text>
        </View>
      </View>

      <View style={styles.scoreSection}>
        <View style={styles.scoreItem}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.scoreValue}>{item.score}/{item.totalMarks}</Text>
        </View>
        <View style={styles.scoreDivider} />
        <View style={styles.scoreItem}>
          <Text style={styles.scoreLabel}>Percentage</Text>
          <Text style={[styles.scoreValue, { color: getGradeColor(item.grade) }]}>{item.percentage}%</Text>
        </View>
        <View style={styles.scoreDivider} />
        <View style={styles.scoreItem}>
          <Text style={styles.scoreLabel}>Rank</Text>
          <View style={styles.rankContainer}>
            <MaterialCommunityIcons
              name={item.rank && item.rank <= 3 ? 'trophy' : 'medal'}
              size={14}
              color={item.rank === 1 ? '#F59E0B' : item.rank === 2 ? '#94A3B8' : item.rank === 3 ? '#CD7F32' : Colors.textTertiary}
            />
            <Text style={styles.scoreValue}>#{item.rank}</Text>
          </View>
        </View>
      </View>

      <ProgressBar
        value={item.percentage}
        color={getGradeColor(item.grade)}
        height={4}
      />

      <View style={styles.resultFooter}>
        <View style={styles.footerItem}>
          <MaterialCommunityIcons name="book-outline" size={14} color={Colors.textTertiary} />
          <Text style={styles.footerText}>{item.subject}</Text>
        </View>
        <View style={styles.footerItem}>
          <MaterialCommunityIcons name="calendar" size={14} color={Colors.textTertiary} />
          <Text style={styles.footerText}>
            {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Results</Text>
        <TouchableOpacity style={styles.exportButton}>
          <MaterialCommunityIcons name="download" size={20} color={Colors.accent} />
          <Text style={styles.exportText}>Export</Text>
        </TouchableOpacity>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search results..."
        onFilter={() => {}}
      />

      {/* Summary Cards */}
      <View style={styles.summaryCards}>
        <View style={[styles.summaryCard, { backgroundColor: Colors.successLight }]}>
          <Text style={[styles.summaryValue, { color: '#059669' }]}>A+</Text>
          <Text style={styles.summaryLabel}>Top Grade</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: Colors.infoLight }]}>
          <Text style={[styles.summaryValue, { color: '#4F46E5' }]}>82%</Text>
          <Text style={styles.summaryLabel}>Average</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: Colors.warningLight }]}>
          <Text style={[styles.summaryValue, { color: '#D97706' }]}>{results.length}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>
      </View>

      <FlatList
        data={filteredResults}
        renderItem={renderResult}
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
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  exportText: {
    ...Typography.bodySmall,
    color: Colors.accent,
    fontWeight: '600',
    marginLeft: 4,
  },
  summaryCards: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  summaryCard: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  summaryValue: {
    ...Typography.h4,
    fontWeight: '700',
  },
  summaryLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  resultCard: {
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
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  resultInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  studentName: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  examName: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  gradeBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradeText: {
    ...Typography.subtitle,
    color: Colors.white,
    fontWeight: '700',
  },
  scoreSection: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  scoreItem: {
    flex: 1,
    alignItems: 'center',
  },
  scoreDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  scoreLabel: {
    ...Typography.caption,
    color: Colors.textTertiary,
    fontSize: 10,
    marginBottom: 4,
  },
  scoreValue: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  rankContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  resultFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginLeft: 4,
  },
});

export default ResultsScreen;
