/**
 * CivicLens Explainable Priority Score Calculator
 * Based on Section 11 of Project Synopsis:
 * - Severity points: Low=1, Medium=2, High=3, Critical=4
 * - Age points based on time open: 0-1 day=0, 2-3 days=1, 4-7 days=2, >7 days=3
 * - Corroboration bonus: Based on number of distinct open reports nearby
 * - Normalized to a 0-100 display score with transparent explainable factors
 */

export const calculatePriorityScore = ({
  severity = 'Medium',
  createdAt = new Date(),
  nearbyCount = 0
}) => {
  const factors = [];

  // 1. Severity Points (Scale to max 60)
  let severityPoints = 30;
  switch (severity) {
    case 'Low':
      severityPoints = 15;
      factors.push('Severity: Low impact (+15 pts)');
      break;
    case 'Medium':
      severityPoints = 30;
      factors.push('Severity: Moderate safety/utility impact (+30 pts)');
      break;
    case 'High':
      severityPoints = 45;
      factors.push('Severity: High hazard or disruption (+45 pts)');
      break;
    case 'Critical':
      severityPoints = 60;
      factors.push('Severity: Critical public hazard (+60 pts)');
      break;
    default:
      severityPoints = 30;
      factors.push('Severity: Default moderate (+30 pts)');
  }

  // 2. Age Points based on days open (Scale to max 25)
  const now = new Date();
  const createdDate = new Date(createdAt);
  const diffHours = Math.max(0, (now - createdDate) / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  let agePoints = 0;
  if (diffDays <= 1) {
    agePoints = 0;
    factors.push('Age: Fresh submission (< 24 hrs, +0 pts)');
  } else if (diffDays <= 3) {
    agePoints = 8;
    factors.push(`Age: Open for ${diffDays} days (+8 pts)`);
  } else if (diffDays <= 7) {
    agePoints = 16;
    factors.push(`Age: Open for ${diffDays} days (+16 pts)`);
  } else {
    agePoints = 25;
    factors.push(`Age: Extended backlog (${diffDays} days open, +25 pts)`);
  }

  // 3. Corroboration Bonus (Max 15 pts)
  // Each nearby open report in same category confirms widespread community impact
  const cappedNearby = Math.min(nearbyCount, 3);
  const corroborationBonus = cappedNearby * 5;
  if (corroborationBonus > 0) {
    factors.push(`Corroboration: ${nearbyCount} nearby citizen report(s) (+${corroborationBonus} pts)`);
  } else {
    factors.push('Corroboration: No adjacent duplicate submissions (+0 pts)');
  }

  // Total Normalized Score (0 - 100)
  const totalScore = Math.min(100, Math.max(0, severityPoints + agePoints + corroborationBonus));

  return {
    severityPoints,
    agePoints,
    corroborationBonus,
    totalScore,
    factors
  };
};
