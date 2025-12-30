import React, { useContext, createContext } from "react";
import { abi } from "../abis/contractAbi.json";
import {
  useAddress,
  useContract,
  useConnect,
  useConnectionStatus,
  useContractWrite,
  metamaskWallet,
} from "@thirdweb-dev/react";
import { ethers } from "ethers";
import { EditionMetadataWithOwnerOutputSchema } from "@thirdweb-dev/sdk";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const StateContext = createContext();

const metamaskConfig = metamaskWallet();

/**
 * Extract human-readable error message from smart contract errors
 * Handles: revert reasons, custom errors, gas issues, and network errors
 */
const extractContractError = (error) => {
  // User rejected transaction
  if (error?.code === 4001 || error?.code === "ACTION_REJECTED") {
    return { type: "user_rejected", message: "Transaction cancelled by user." };
  }

  // Try to extract revert reason from various error formats
  let revertReason = null;

  // Check common locations for revert reason
  if (error?.reason) {
    revertReason = error.reason;
  } else if (error?.error?.message) {
    revertReason = error.error.message;
  } else if (error?.data?.message) {
    revertReason = error.data.message;
  } else if (error?.message) {
    // Parse revert reason from error message
    const match = error.message.match(/reason="([^"]+)"/);
    if (match) {
      revertReason = match[1];
    } else if (error.message.includes("execution reverted:")) {
      revertReason = error.message.split("execution reverted:")[1]?.trim();
    } else if (error.message.includes("reverted with reason string")) {
      const reasonMatch = error.message.match(/reverted with reason string '([^']+)'/);
      if (reasonMatch) revertReason = reasonMatch[1];
    }
  }

  // Handle specific smart contract revert messages
  if (revertReason) {
    // Clean up the revert reason
    revertReason = revertReason.replace(/^Error: /, "").trim();
    
    // Map technical messages to user-friendly ones
    const friendlyMessages = {
      "Deadline must be in the future": "The deadline must be a future date.",
      "No campaign exist with this ID": "This campaign doesn't exist or has been deleted.",
      "Update error: amount collected": "Cannot update a campaign that has already received donations.",
      "Funds withdrawed before": "Funds have already been withdrawn from this campaign.",
      "Target amount has reached": "This campaign has reached its funding goal.",
      "Null value not acceptable": "Please fill in all required fields.",
      "Unauthorized Entity": "You don't have permission to perform this action.",
    };

    return {
      type: "contract_revert",
      message: friendlyMessages[revertReason] || revertReason,
      raw: revertReason,
    };
  }

  // Handle custom errors (LowEtherAmount, DeadLine)
  if (error?.message?.includes("LowEtherAmount")) {
    return { type: "contract_revert", message: "Donation amount must be greater than 0." };
  }
  if (error?.message?.includes("DeadLine")) {
    return { type: "contract_revert", message: "The campaign deadline has passed." };
  }

  // Handle gas estimation errors (usually means contract will revert)
  if (error?.message?.includes("gas") || error?.message?.includes("UNPREDICTABLE_GAS_LIMIT")) {
    return { type: "gas_error", message: "Transaction would fail. Please check your input and try again." };
  }

  // Handle insufficient funds
  if (error?.message?.includes("insufficient funds")) {
    return { type: "insufficient_funds", message: "Insufficient funds in your wallet." };
  }

  // Handle network errors
  if (error?.message?.includes("network") || error?.code === "NETWORK_ERROR") {
    return { type: "network_error", message: "Network error. Please check your connection." };
  }

  // Default fallback
  return { type: "unknown", message: "Transaction failed. Please try again." };
};

export const StateContextProvider = ({ children }) => {
  const { contract } = useContract(
    "0xc498F9710257C20D12b41Ab4d73F9d651FE269f3"
  );
  const { mutateAsync: createCampaign } = useContractWrite(
    contract,
    "createCampaign"
  );

  const address = useAddress();
  const connect = useConnect();
  const connectionStatus = useConnectionStatus();
  
  // Wrapper function to connect with MetaMask
  const connectWithMetamask = () => connect(metamaskConfig);

  const publishCampaign = async (form) => {
    // Debug: Check if wallet and contract are ready
    if (!address) {
      toast.error("Please connect your wallet first.");
      return { success: false, error: "Wallet not connected" };
    }
    if (!contract) {
      toast.error("Contract not loaded. Please switch to Sepolia network and refresh.");
      return { success: false, error: "Contract not loaded" };
    }
    
    try {
      const data = await createCampaign({
        args: [
          address, // owner
          form.title, // title
          form.category, // category
          form.email, // email
          form.description, // description
          form.target,
          new Date(form.deadline).getTime(), // deadline,
          form.image,
          form.faqs,
          form.packages,
        ],
      });

      console.log("contract call success", data);
      toast.success("Campaign created successfully!");
      return { success: true, data };
    } catch (error) {
      console.log("contract call failure", error);
      const { message } = extractContractError(error);
      toast.error(message);
      return { success: false, error, message };
    }
  };
  const updateCampaign = async (form) => {
    try {
      const data = await contract.call("updateCampaign", [
        form.id, // campaign id
        form.title, // title
        form.category,
        form.email, // email
        form.description, // description
        form.target,
        new Date(form.deadline).getTime(), // deadline,
        form.image,
        form.faqs,
        form.packages,
      ]);
      toast.success("Campaign updated successfully.");
      console.log("contract call success", data);
      return { success: true, data };
    } catch (error) {
      console.log("contract call failure", error);
      const { message } = extractContractError(error);
      toast.error(message);
      return { success: false, error, message };
    }
  };

  const deleteCampaign = async (pId) => {
    try {
      const data = await contract.call("deleteCampaign", [pId]);
      toast.success("Campaign deleted successfully.");
      console.log("contract call success", data);
      return { success: true, data };
    } catch (error) {
      console.log("contract call failure", error);
      const { message } = extractContractError(error);
      toast.error(message);
      return { success: false, error, message };
    }
  };

  const getCampaigns = async () => {
    const campaigns = await contract.call("getCampaigns");
    console.log("campaigns", campaigns);
    const parsedCampaings = campaigns.map((campaign, i) => ({
      owner: campaign.owner,
      title: campaign.title,
      category: campaign.category,
      email: campaign.email,
      description: campaign.description,
      target: ethers.utils.formatEther(campaign.target.toString()),
      deadline: campaign.deadline.toNumber(),
      amountCollected: ethers.utils.formatEther(
        campaign.amountCollected.toString()
      ),
      image: campaign.image,
      pId: i,
      faqs: campaign.faqs,
      packages: campaign.packages,
    }));

    return parsedCampaings;
  };

  const getUserCampaigns = async () => {
    const allCampaigns = await getCampaigns();

    const filteredCampaigns = allCampaigns.filter(
      (campaign) => campaign.owner === address
    );

    return filteredCampaigns;
  };

  const donate = async (pId, amount) => {
    // Check wallet and contract
    if (!address) {
      toast.error("Please connect your wallet first.");
      return { success: false, error: "Wallet not connected" };
    }
    if (!contract) {
      toast.error("Contract not loaded. Please switch to Sepolia network and refresh.");
      return { success: false, error: "Contract not loaded" };
    }
    
    try {
      const data = await contract.call("donateToCampaign", [pId], {
        value: ethers.utils.parseEther(amount),
      });
      toast.success("Donation successful! Thank you for your support.");
      return { success: true, data };
    } catch (err) {
      console.log("Error occured while making donation", err);
      const { message } = extractContractError(err);
      toast.error(message);
      return { success: false, error: err, message };
    }
  };

  const payOutToCampaignTeam = async (pId) => {
    try {
      const data = await contract.call("payOutToCampaignTeam", [pId]);
      toast.success("Campaign funds successfully withdrawn!");
      return { success: true, data };
    } catch (err) {
      console.log("Error occured while withdrawing funds", err);
      const { message } = extractContractError(err);
      toast.error(message);
      return { success: false, error: err, message };
    }
  };
  const getDonations = async (pId) => {
    const donations = await contract.call("getDonators", [pId]);
    const numberOfDonations = donations[0].length;

    const parsedDonations = [];

    for (let i = 0; i < numberOfDonations; i++) {
      parsedDonations.push({
        donator: donations[0][i],
        donation: ethers.utils.formatEther(donations[1][i].toString()),
      });
    }

    return parsedDonations;
  };

  const getNumberOfCampaignsDonatedTo = async (donatorAddress) => {
    const allCampaigns = await getCampaigns();
    let donationCount = 0;

    for (const campaign of allCampaigns) {
      const donations = await getDonations(campaign.pId);
      const hasDonated = donations.some(
        (donation) =>
          donation.donator.toLowerCase() === donatorAddress.toLowerCase()
      );
      if (hasDonated) {
        donationCount++;
      }
    }

    return donationCount;
  };
  return (
    <StateContext.Provider
      value={{
        address,
        contract,
        connect: connectWithMetamask,
        connectionStatus,
        createCampaign: publishCampaign,
        getCampaigns,
        getUserCampaigns,
        donate,
        getDonations,
        payOutToCampaignTeam,
        updateCampaign,
        deleteCampaign,
        getNumberOfCampaignsDonatedTo,
      }}
    >
      {children}
    </StateContext.Provider>
  );
};

export const useStateContext = () => useContext(StateContext);
