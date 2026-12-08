/** Gold "$20 Reward" badge for lost items whose owner offers a reward. Shows nothing when there is no reward. */
const RewardBadge = ({ reward, className = '' }: { reward?: number | null; className?: string }) => {
  if (!reward) return null;
  return (
    <span className={`laf-reward-badge ${className}`} title="Reward offered by the owner, paid in person">
      <span aria-hidden="true">★</span> ${reward} Reward
    </span>
  );
};

export default RewardBadge;
