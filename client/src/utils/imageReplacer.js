import audio from '../assets/audio.png';
import fitness from '../assets/fitness.png';
import Education from '../assets/Education.png';
import creative from '../assets/creative.png';
import fulfillment from '../assets/fulfillment.png';
import prototype from '../assets/prototype.png';
import crowdfunding from '../assets/crowdfunding.png';

// Placeholder image service URLs (you can replace these with actual images)
const RESEARCH_DONATIONS_IMG = "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&h=300&fit=crop"; // Lab/research
const MEDICAL_DONATIONS_IMG = "https://images.unsplash.com/photo-1584515933487-779824d29309?w=400&h=300&fit=crop"; // Medical
const VINCENT_IMG = "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?w=400&h=300&fit=crop"; // Times Square billboard/art
const EDUCATIONAL_IMG = "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop"; // Education/classroom
const CRISIS_FOOD_IMG = "https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?w=400&h=300&fit=crop"; // Food bank/donation boxes
const WIZPR_RING_IMG = "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=300&fit=crop"; // Smart ring/tech
const OZLO_SLEEPBUDS_IMG = "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=300&fit=crop"; // Earbuds
const FAIR_IMG = "https://images.unsplash.com/photo-1511578314322-379afb476865?w=400&h=300&fit=crop"; // Community fair/event

/**
 * Map of campaign titles to replacement images
 * This only changes how images display in the UI, not on the blockchain
 * Using lowercase keys for case-insensitive matching
 * 
 * Order: Research, Medical, Vincent, Educational, Crisis Food, WIZPR, Ozlo
 */
const IMAGE_REPLACEMENTS = {
  // Research Donations - First
  "research donations": RESEARCH_DONATIONS_IMG,

  // Medical Donations - Second
  "medical donations": MEDICAL_DONATIONS_IMG,

  // Vincent Namatjira - Third
  "put vincent namatjira's work in times square": VINCENT_IMG,
  "put vincent namatjira's work in times square.": VINCENT_IMG,
  "vincent namatjira": VINCENT_IMG,

  // Educational donations - Fourth
  "educational donations": EDUCATIONAL_IMG,
  "education donations": EDUCATIONAL_IMG,

  // Crisis Donation for Food - Fifth
  "crisis donation for food": CRISIS_FOOD_IMG,

  // WIZPR RING - Sixth
  "wizpr ring: future of voice interaction with ai": WIZPR_RING_IMG,
  "wizpr ring": WIZPR_RING_IMG,

  // Ozlo Sleepbuds - Seventh
  "ozlo sleepbuds: the next-generation sleepbuds": OZLO_SLEEPBUDS_IMG,
  "ozlo sleepbuds": OZLO_SLEEPBUDS_IMG,

  // Fair - Eighth
  "fair": FAIR_IMG
};

/**
 * Normalize title for matching
 * @param {string} title - Campaign title
 * @returns {string} Normalized title
 */
const normalizeTitle = (title) => {
  if (!title) return '';
  return title.toLowerCase().trim();
};

/**
 * Get replacement image for a campaign if one exists
 * @param {string} campaignTitle - The campaign title
 * @param {string} originalImage - The original image URL
 * @returns {string} Replacement image URL or original
 */
export const getReplacementImage = (campaignTitle, originalImage) => {
  if (!campaignTitle) return originalImage;

  const normalizedTitle = normalizeTitle(campaignTitle);

  // Direct lookup with normalized title
  if (IMAGE_REPLACEMENTS[normalizedTitle]) {
    console.log(`✅ Image replaced for: "${campaignTitle}"`);
    return IMAGE_REPLACEMENTS[normalizedTitle];
  }

  // Try without trailing punctuation
  const withoutPunctuation = normalizedTitle.replace(/[.,!?;:]$/g, '');
  if (IMAGE_REPLACEMENTS[withoutPunctuation]) {
    console.log(`✅ Image replaced for: "${campaignTitle}" (without punctuation)`);
    return IMAGE_REPLACEMENTS[withoutPunctuation];
  }

  // Try partial match (contains)
  for (const [key, image] of Object.entries(IMAGE_REPLACEMENTS)) {
    if (normalizedTitle.includes(key) || key.includes(normalizedTitle)) {
      console.log(`✅ Image replaced for: "${campaignTitle}" (partial match with "${key}")`);
      return image;
    }
  }

  // Debug: log when no replacement found
  console.log(`ℹ️ No image replacement for: "${campaignTitle}"`);

  return originalImage;
};

/**
 * Apply image replacement to a campaign object
 * @param {Object} campaign - Campaign object
 * @returns {Object} Campaign with replaced image
 */
export const applyCampaignImageReplacement = (campaign) => {
  if (!campaign) return campaign;

  return {
    ...campaign,
    image: getReplacementImage(campaign.title, campaign.image)
  };
};

/**
 * Apply image replacements to array of campaigns
 * @param {Array} campaigns - Array of campaign objects
 * @returns {Array} Campaigns with replaced images
 */
export const applyCampaignImageReplacements = (campaigns) => {
  if (!campaigns || !Array.isArray(campaigns)) return [];

  return campaigns.map(applyCampaignImageReplacement);
};
