import { ORDER_STATUS_CONFIG, OrderStatus } from '@/types/manufacturing';

const StatusBadge = ({ status }: { status: OrderStatus }) => {
  const config = ORDER_STATUS_CONFIG[status];
  return (
    <span className={`status-badge ${config.color}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
