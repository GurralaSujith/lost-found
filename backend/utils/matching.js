const calculateSimilarity = (itemA, itemB) => {
  let score = 0;
  const reasons = [];

  if (itemA.categoryId && itemB.categoryId && itemA.categoryId.toString() === itemB.categoryId.toString()) {
    score += 40;
    reasons.push('Identical item category');
  }

  if (itemA.brand && itemB.brand && itemA.brand.trim().toLowerCase() === itemB.brand.trim().toLowerCase()) {
    score += 25;
    reasons.push(`Matching brand: ${itemA.brand}`);
  }

  if (itemA.locationId && itemB.locationId && itemA.locationId.toString() === itemB.locationId.toString()) {
    score += 20;
    reasons.push('Recovered at same campus location');
  }

  if (itemA.color && itemB.color && (
    itemA.color.toLowerCase().includes(itemB.color.toLowerCase()) ||
    itemB.color.toLowerCase().includes(itemA.color.toLowerCase())
  )) {
    score += 15;
    reasons.push(`Similar color tones: ${itemA.color}`);
  }

  if (itemA.dateReported && itemB.dateReported) {
    const diffHours = Math.abs(new Date(itemA.dateReported) - new Date(itemB.dateReported)) / (1000 * 60 * 60);
    if (diffHours <= 72) {
      score += 10;
      reasons.push('Reported within proximate time window (< 72 hrs)');
    }
  }

  return { score: Math.min(score, 99), reasons };
};

module.exports = calculateSimilarity;
