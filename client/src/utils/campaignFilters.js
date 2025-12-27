/**
 * List of campaign titles to exclude from display
 * Using lowercase for case-insensitive matching
 * 
 * Note: Campaigns with image replacements are no longer excluded
 * They will show with different images instead
 */
export const EXCLUDED_CAMPAIGNS = [
  // Currently empty - campaigns now show with replaced images
];

/**
 * Debug helper to log all campaign titles
 * @param {Array} campaigns - Array of campaign objects
 */
export const logCampaignTitles = (campaigns) => {
  if (!campaigns || !Array.isArray(campaigns)) return;

  console.log("📋 All Campaign Titles:");
  campaigns.forEach((campaign, index) => {
    if (campaign && campaign.title) {
      console.log(`${index + 1}. "${campaign.title}"`);
    }
  });
};

/**
 * Filter out excluded campaigns
 * @param {Array} campaigns - Array of campaign objects
 * @returns {Array} Filtered campaigns
 */
export const filterExcludedCampaigns = (campaigns) => {
  if (!campaigns || !Array.isArray(campaigns)) return [];

  // Debug: Log all campaign titles (comment out in production)
  // logCampaignTitles(campaigns);

  return campaigns.filter((campaign) => {
    // Check if campaign object is valid
    if (!campaign || campaign.owner === "0x0000000000000000000000000000000000000000") {
      return false;
    }

    // Check if campaign has a title
    if (!campaign.title) {
      return true; // Keep campaigns without titles (shouldn't happen)
    }

    // Normalize title: lowercase and trim whitespace
    const normalizedTitle = campaign.title.toLowerCase().trim();

    // Check if normalized title is in excluded list
    const isExcluded = EXCLUDED_CAMPAIGNS.some(excludedTitle =>
      normalizedTitle === excludedTitle ||
      normalizedTitle.includes(excludedTitle) ||
      excludedTitle.includes(normalizedTitle)
    );

    // Log excluded campaigns for debugging
    if (isExcluded) {
      console.log(`🚫 Filtered out campaign: "${campaign.title}"`);
    }

    return !isExcluded;
  });
};
