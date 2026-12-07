'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { DivisionStats, TopicStats } from '@/types';

interface ProficiencyChartsProps {
  divisionStats: DivisionStats[];
  topicStats: TopicStats[];
}

export function ProficiencyCharts({
  divisionStats,
  topicStats,
}: ProficiencyChartsProps) {
  const { hydrated } = usePrepPulse();

  const radarData = divisionStats.map((d) => ({
    division: d.shortName,
    Accuracy: d.accuracy,
    Efficiency: d.weightedEfficiency,
  }));

  const attemptedTopics = topicStats
    .filter((t) => t.attempted > 0)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted);
  const barData = (attemptedTopics.length > 0
    ? attemptedTopics.slice(0, 10)
    : topicStats.slice(0, 8)
  ).map((t) => ({
    topic: t.topic.length > 14 ? `${t.topic.slice(0, 13)}…` : t.topic,
    fullTopic: t.topic,
    Accuracy: t.accuracy,
    Efficiency: t.weightedEfficiency,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Division Radar Chart */}
      <div className="min-w-0 rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-5">
        <div className="mb-3">
          <h3 className="text-base font-semibold text-white">
            Division Readiness Radar
          </h3>
          <p className="text-xs text-zinc-400">
            Accuracy vs. difficulty-weighted efficiency across all 4 placement divisions
          </p>
        </div>

        <div className="h-72 w-full">
          {hydrated ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="#27272a" />
                <PolarAngleAxis
                  dataKey="division"
                  tick={{ fill: '#d4d4d8', fontSize: 12 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: '#71717a', fontSize: 10 }}
                />
                <Radar
                  name="Accuracy %"
                  dataKey="Accuracy"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.35}
                />
                <Radar
                  name="Weighted Efficiency %"
                  dataKey="Efficiency"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.22}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#09090b',
                    borderColor: '#27272a',
                    borderRadius: '0.75rem',
                    color: '#f4f4f5',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full animate-pulse rounded-xl bg-zinc-950/60" />
          )}
        </div>
      </div>

      {/* Topic Accuracy Bar Chart */}
      <div className="min-w-0 rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-5">
        <div className="mb-3">
          <h3 className="text-base font-semibold text-white">
            Topic Accuracy & Efficiency
          </h3>
          <p className="text-xs text-zinc-400">
            {attemptedTopics.length > 0
              ? `Showing performance across ${attemptedTopics.length} practiced topics`
              : 'Sample topic layout — answer questions in Practice Arena to populate live bars'}
          </p>
        </div>

        <div className="h-72 w-full">
          {hydrated ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 10, right: 12, left: -12, bottom: 28 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis
                  dataKey="topic"
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  angle={-22}
                  textAnchor="end"
                  height={62}
                  interval={0}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#71717a', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#09090b',
                    borderColor: '#27272a',
                    borderRadius: '0.75rem',
                    color: '#f4f4f5',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="Accuracy"
                  name="Accuracy %"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="Efficiency"
                  name="Weighted Efficiency %"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full animate-pulse rounded-xl bg-zinc-950/60" />
          )}
        </div>
      </div>
    </div>
  );
}
