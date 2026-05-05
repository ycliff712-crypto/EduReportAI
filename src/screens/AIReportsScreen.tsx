import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Gradients } from '../theme';
import { StatusBadge } from '../components';
import { aiReports } from '../utils/mockData';
import { AIReport } from '../types';

const AIReportsScreen: React.FC = () => {
  const [selectedType, setSelectedType] = useState('all');

  const types = ['all', 'class', 'overall', 'subject', 'student'];

  const filteredReports = aiReports.filter(
    (r) => selectedType === 'all' || r.type === selectedType
  );

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'class': return 'google-classroom';
      case 'student': return 'account';
      case 'subject': return 'book-open-variant';
      case 'overall': return 'chart-box';
      default: return 'file-chart';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'class': return '#3B82F6';
      case 'student': return '#10B981';
      case 'subject': return '#8B5CF6';
      case 'overall': return '#F59E0B';
      default: return Colors.accent;
    }
  };

  const renderReport = ({ item }: { item: AIReport }) => (
    <TouchableOpacity style={styles.reportCard} activeOpacity={0.7}>
      <View style={styles.reportHeader}>
        <View style={[styles.typeIcon, { backgroundColor: getTypeColor(item.type) + '15' }]}>
          <MaterialCommunityIcons
            name={getTypeIcon(item.type) as keyof typeof MaterialCommunityIcons.glyphMap}
            size={24}
            color={getTypeColor(item.type)}
          />
        </View>
        <View style={styles.reportTitleContainer}>
          <Text style={styles.reportTitle}>{item.title}</Text>
          <View style={styles.reportMeta}>
            <MaterialCommunityIcons name="calendar" size={12} color={Colors.textTertiary} />
            <Text style={styles.reportDate}>{new Date(item.generatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
          </View>
        </View>
        <StatusBadge
          status={item.status}
          variant={item.status === 'ready' ? 'success' : item.status === 'generating' ? 'warning' : 'danger'}
        />
      </View>

      <Text style={styles.reportSummary}>{item.summary}</Text>

      <View style={styles.insightsContainer}>
        <Text style={styles.insightsTitle}>
          <MaterialCommunityIcons name="lightbulb-outline" size={14} color={Colors.accent} /> Key Insights
        </Text>
        {item.insights.slice(0, 3).map((insight, index) => (
          <View key={index} style={styles.insightItem}>
            <View style={styles.insightDot} />
            <Text style={styles.insightText}>{insight}</Text>
          </View>
        ))}
        {item.insights.length > 3 && (
          <Text style={styles.moreInsights}>+{item.insights.length - 3} more insights</Text>
        )}
      </View>

      <View style={styles.reportActions}>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="eye" size={16} color={Colors.accent} />
          <Text style={styles.actionText}>View Full Report</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButtonOutline}>
          <MaterialCommunityIcons name="share-variant" size={16} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButtonOutline}>
          <MaterialCommunityIcons name="download" size={16} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>AI Reports</Text>
        <TouchableOpacity style={styles.generateButton}>
          <LinearGradient
            colors={Gradients.accent}
            style={styles.generateGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <MaterialCommunityIcons name="creation" size={18} color={Colors.white} />
            <Text style={styles.generateText}>Generate</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* AI Banner */}
      <View style={styles.bannerContainer}>
        <LinearGradient
          colors={['#1B3A5C', '#2A5A8C']}
          style={styles.banner}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.bannerContent}>
            <MaterialCommunityIcons name="robot" size={32} color="rgba(255,255,255,0.3)" />
            <View style={styles.bannerText}>
              <Text style={styles.bannerTitle}>AI-Powered Insights</Text>
              <Text style={styles.bannerSubtitle}>
                Generate comprehensive reports with intelligent analysis
              </Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Type Filter */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={types}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterTab, selectedType === item && styles.filterTabActive]}
              onPress={() => setSelectedType(item)}
            >
              <Text
                style={[styles.filterText, selectedType === item && styles.filterTextActive]}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item}
        />
      </View>

      <FlatList
        data={filteredReports}
        renderItem={renderReport}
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
  generateButton: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  generateGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  generateText: {
    ...Typography.bodySmall,
    color: Colors.white,
    fontWeight: '600',
    marginLeft: 4,
  },
  bannerContainer: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
  },
  banner: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    overflow: 'hidden',
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  bannerTitle: {
    ...Typography.subtitle,
    color: Colors.white,
    fontWeight: '600',
  },
  bannerSubtitle: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  filterContainer: {
    paddingVertical: Spacing.md,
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
    paddingBottom: Spacing.xxl,
  },
  reportCard: {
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
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  typeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  reportTitleContainer: {
    flex: 1,
  },
  reportTitle: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  reportMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  reportDate: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginLeft: 4,
  },
  reportSummary: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  insightsContainer: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  insightsTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  insightDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.accent,
    marginTop: 6,
    marginRight: Spacing.sm,
  },
  insightText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  moreInsights: {
    ...Typography.caption,
    color: Colors.accent,
    fontWeight: '600',
    marginTop: 4,
  },
  reportActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.accent + '10',
  },
  actionText: {
    ...Typography.bodySmall,
    color: Colors.accent,
    fontWeight: '600',
    marginLeft: 4,
  },
  actionButtonOutline: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AIReportsScreen;
