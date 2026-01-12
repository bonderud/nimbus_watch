// Job Analytics Dashboard Component

import React from 'react';
import type { JobAnalytics } from '@nimbus-watch/shared';
import { SalaryDistributionChart } from './SalaryDistributionChart';
import { CategoryPieChart } from './CategoryPieChart';
import { CompetitionScatter } from './CompetitionScatter';
import { TrendLineChart } from './TrendLineChart';
import { SkillsDemandChart } from './SkillsDemandChart';
import { InsightsList } from './InsightCard';
import { OverviewStats } from './OverviewStats';
import { OpportunitiesList } from './OpportunitiesList';
import { formatNumber, formatCurrency } from './chartUtils';

interface JobAnalyticsDashboardProps {
  analytics: JobAnalytics;
  userSkills?: string[];
  onJobClick?: (id: string) => void;
  onFilterChange?: (filterKey: string, value: any) => void;
}

export function JobAnalyticsDashboard({
  analytics,
  userSkills = [],
  onJobClick,
  onFilterChange,
}: JobAnalyticsDashboardProps) {
  const { overview, distributions, trends, insights, opportunities } = analytics;

  // Transform salary histogram data
  const salaryData = distributions.salary.histogram;

  // Transform for competition scatter
  const scatterData = opportunities.lowCompetition.map((job: any) => ({
    id: job.id,
    title: job.title,
    salary: ((job.salary?.min || 0) + (job.salary?.max || 0)) / 2,
    competition: job.estimatedApplicants || 0,
    freshness: job.postedAt 
      ? 1 - (Date.now() - new Date(job.postedAt).getTime()) / (7 * 24 * 60 * 60 * 1000)
      : 0.5,
  }));

  return (
    <div className="space-y-6 p-4">
      {/* Overview Stats */}
      <OverviewStats
        title="Job Market Overview"
        stats={[
          { label: 'Total Jobs', value: formatNumber(overview.totalJobs), icon: '💼' },
          { label: 'Fresh (24h)', value: overview.freshJobs, icon: '🆕' },
          { label: 'Remote Jobs', value: overview.remoteJobs, icon: '🏠' },
          { label: 'Median Salary', value: formatCurrency(overview.medianSalary), icon: '💰' },
          { label: 'Avg Competition', value: Math.round(overview.avgCompetition), icon: '👥' },
        ]}
        columns={4}
      />

      {/* Insights */}
      {insights.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Key Insights</h3>
          <InsightsList insights={insights} />
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalaryDistributionChart
          data={salaryData}
          median={distributions.salary.median}
          title="Salary Distribution"
        />
        
        <CategoryPieChart
          data={distributions.experienceLevel.categories}
          title="Experience Level Breakdown"
          onCategoryClick={(cat) => onFilterChange?.('experienceLevel', cat)}
        />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkillsDemandChart
          data={trends.demandBySkill}
          userSkills={userSkills}
          title="Top Skills in Demand"
        />

        <CategoryPieChart
          data={distributions.remote.categories}
          title="Remote Work Options"
          onCategoryClick={(cat) => onFilterChange?.('remoteType', cat)}
        />
      </div>

      {/* Competition Analysis */}
      {scatterData.length > 0 && (
        <CompetitionScatter
          data={scatterData}
          onPointClick={onJobClick}
        />
      )}

      {/* Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendLineChart
          data={trends.postingVelocity.points}
          title="Job Posting Velocity"
          valueLabel="Jobs Posted"
        />

        {trends.salaryTrend.points.length > 0 && (
          <TrendLineChart
            data={trends.salaryTrend.points}
            title="Salary Trend"
            valueLabel="Avg Salary"
            color="#10b981"
          />
        )}
      </div>

      {/* Opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <OpportunitiesList
          title="Low Competition"
          icon="🎯"
          items={opportunities.lowCompetition.map((job: any) => ({
            id: job.id,
            title: job.title,
            subtitle: job.company,
            highlight: `Only ${job.estimatedApplicants} applicants`,
          }))}
          onItemClick={onJobClick}
        />

        <OpportunitiesList
          title="Above Market"
          icon="💎"
          items={opportunities.aboveMarket.map((job: any) => ({
            id: job.id,
            title: job.title,
            subtitle: job.company,
            highlight: job.salary ? formatCurrency(job.salary.max) : undefined,
          }))}
          onItemClick={onJobClick}
        />

        <OpportunitiesList
          title="Fresh Listings"
          icon="🆕"
          items={opportunities.freshListings.map((job: any) => ({
            id: job.id,
            title: job.title,
            subtitle: job.company,
            badges: [{ label: 'New' }],
          }))}
          onItemClick={onJobClick}
        />

        <OpportunitiesList
          title="Direct Hire"
          icon="🏢"
          items={opportunities.directHire.map((job: any) => ({
            id: job.id,
            title: job.title,
            subtitle: job.company,
            highlight: 'Company career page',
          }))}
          onItemClick={onJobClick}
        />
      </div>
    </div>
  );
}
