import React from 'react';
import { tagType, thirdweb } from '../assets';
import { daysLeft } from '../utils';
import { getReplacementImage } from '../utils/imageReplacer';

const FundCard = ({ owner, title, category, description, target, deadline, amountCollected, image, handleClick ,faqs }) => {
  const remainingDays = daysLeft(deadline);
  
  // Get replacement image if one exists for this campaign
  const displayImage = getReplacementImage(title, image[0]);

  return (
    <div
      className="w-full sm:max-w-[240px] rounded-[15px] bg-white dark:bg-[#1c1c24] cursor-pointer hover-dramatic transition-smooth overflow-hidden shadow-glow-multi"
      onClick={handleClick}
    >
      <div className="img-zoom overflow-hidden rounded-t-[15px] relative">
        <img src={displayImage} alt="fund" className="w-full h-[150px] object-cover" />
      </div>

      <div className="flex flex-col p-4">
        <div className="flex flex-row items-center mb-[18px]">
          <img src={tagType} alt="tag" className="w-[17px] h-[17px] object-contain" />
          <p className="ml-[12px] mt-[2px] font-epilogue font-medium text-[12px] text-[#808191]">{category}</p>
        </div>

        <div className="block">
          <h3 className="font-epilogue font-semibold text-[16px] text-left leading-[26px] truncate">{title}</h3>
          <p className="mt-[5px] font-epilogue font-normal text-[#808191] text-left leading-[18px] truncate">
            {description}
          </p>
        </div>

        <div className="flex justify-between flex-wrap mt-[15px] gap-2">
          <div className="flex flex-col">
            <h4 className="font-epilogue font-semibold text-[14px] text-[#b2b3bd] leading-[22px]">{amountCollected}</h4>
            <p className="mt-[3px] font-epilogue font-normal text-[12px] leading-[18px] text-[#808191]">
              Raised of {target}
            </p>
          </div>

          <div className="flex flex-col">
            <h4 className="font-epilogue font-semibold text-[14px] text-[#b2b3bd] leading-[22px]">{remainingDays}</h4>
            <p className="mt-[3px] font-epilogue font-normal text-[12px] leading-[18px] text-[#808191]">
              Days Left
            </p>
          </div>
        </div>

        <div className="flex items-center mt-[20px] gap-[12px]">
          <div className="w-[30px] h-[30px] rounded-full flex justify-center items-center bg-[#13131a]">
            <img src={thirdweb} alt="user" className="w-1/2 h-1/2 object-contain" />
          </div>
          <p className="flex-1 font-epilogue font-normal text-[12px] text-[#808191] truncate">
            by <span className="text-[#b2b3bd]">{owner}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default FundCard;