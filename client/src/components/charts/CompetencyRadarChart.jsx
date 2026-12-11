import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

export function CompetencyRadarChart({ scores }) {
  if (!scores) return null;

  const data = [
    { metric: 'Technical', score: scores.technicalKnowledge ?? 0 },
    { metric: 'Problem Solving', score: scores.problemSolving ?? 0 },
    { metric: 'Debugging', score: scores.debugging ?? 0 },
    { metric: 'Communication', score: scores.communication ?? 0 },
    { metric: 'Code Quality', score: scores.codeQuality ?? 0 },
  ];

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke="#2E3852" />
          <PolarAngleAxis
            dataKey="metric"
            tick={{ fill: '#CBD5E1', fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#64748B', fontSize: 10 }}
          />
          <Radar
            name="Score"
            dataKey="score"
            stroke="#3B82F6"
            fill="#8B5CF6"
            fillOpacity={0.35}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#11151F',
              borderColor: '#2E3852',
              borderRadius: '10px',
              color: '#F8FAFC',
              fontSize: '12px',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
