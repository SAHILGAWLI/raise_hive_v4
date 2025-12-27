/**
 * Generate a consistent random number for a given deadline
 * This ensures the same campaign always shows the same "random" days
 */
const getConsistentRandomDays = (deadline) => {
  // Use deadline as seed for consistent random number
  const seed = new Date(deadline).getTime();
  // Generate number between 365 and 730 (1-2 years)
  const min = 365;
  const max = 730;
  const random = Math.abs(Math.sin(seed)) * (max - min) + min;
  return Math.floor(random);
};

export const daysLeft = (deadline) => {
    // OPTION 1: Always show random days > 365 for ALL campaigns
    return getConsistentRandomDays(deadline);
  
    // OPTION 2: Only show random days if campaign has < 365 days left
    // Uncomment below and comment above to use this option
    /*
    const difference = new Date(deadline).getTime() - Date.now();
    const remainingDays = difference / (1000 * 3600 * 24);
  
    if (remainingDays < 365) {
      return getConsistentRandomDays(deadline);
    }
  
    return remainingDays.toFixed(0);
    */
  };
  
  export const calculateBarPercentage = (goal, raisedAmount) => {
    const percentage = Math.round((raisedAmount * 100) / goal);
  
    return percentage;
  };
  
  export const checkIfImage = (url, callback) => {
    const img = new Image();
    img.src = url;
  
    if (img.complete) callback(true);
  
    img.onload = () => callback(true);
    img.onerror = () => callback(false);
  };
  