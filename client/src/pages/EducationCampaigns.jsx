import { useState, useEffect } from 'react';
import { useStateContext } from '../context';
import { AllCampaigns, Loader } from '../components';
import { filterExcludedCampaigns } from '../utils/campaignFilters';

const EducationCampaigns = () => {
  const { contract, getCampaigns } = useStateContext();

  const [isLoading, setIsLoading] = useState(true);
  const [campaigns, setCampaigns] = useState([]);

  const fetchCampaigns = async () => {
    setIsLoading(true); 
    const data = await getCampaigns(); 
    const filtered = filterExcludedCampaigns(data || []);
    setCampaigns(filtered); 
    setIsLoading(false); 
  };

  useEffect(() => {
    if (contract) fetchCampaigns(); 
  }, [contract]);

  if (isLoading) {
    return <Loader />; 
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-center">Education Campaigns</h1>
      <div className="flex"> 
        {campaigns.length === 0 ? (
          <div>No campaigns found.</div> 
        ) : (
          <AllCampaigns
          campaigns={campaigns.filter((campaign) => campaign.category === 'Education')}
          />  
        )}
      </div>
    </div>
  );
};

export default EducationCampaigns;
