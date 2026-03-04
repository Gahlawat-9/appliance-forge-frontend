import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  colorIndex: 1 | 2 | 3 | 4;
}

const colorMap = {
  1: 'border-l-4 border-l-kpi-1',
  2: 'border-l-4 border-l-kpi-2',
  3: 'border-l-4 border-l-kpi-3',
  4: 'border-l-4 border-l-kpi-4',
};

const iconColorMap = {
  1: 'text-kpi-1 bg-kpi-1/10',
  2: 'text-kpi-2 bg-kpi-2/10',
  3: 'text-kpi-3 bg-kpi-3/10',
  4: 'text-kpi-4 bg-kpi-4/10',
};

const KPICard = ({ title, value, icon: Icon, colorIndex }: KPICardProps) => (
  <div className={`kpi-card ${colorMap[colorIndex]}`}>
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground font-medium">{title}</span>
      <div className={`p-2 rounded-lg ${iconColorMap[colorIndex]}`}>
        <Icon className="w-4 h-4" />
      </div>
    </div>
    <span className="text-2xl font-bold text-foreground">{value}</span>
  </div>
);

export default KPICard;
