# Raise Hive Bug Fixes Documentation

This document tracks bugs discovered in Raise Hive and their fixes.

---

## Bug #1: MetaMask Connection State Persistence

### 🐛 The Problem
Wallet connects successfully, but after page refresh or route change the frontend loses the wallet state while MetaMask remains connected, causing inconsistent UI behavior.

**Symptoms:**
- User connects MetaMask successfully
- After refreshing the page, the UI shows "Connect Wallet" button
- MetaMask extension still shows connected
- User has to reconnect every time they refresh or navigate

### 🔍 Root Cause
The `ThirdwebProvider` in `client/src/main.jsx` was missing critical configuration:

1. **No `autoConnect` prop** — Thirdweb SDK didn't attempt to reconnect on page load
2. **No `supportedWallets` array** — SDK didn't know which wallets to persist/restore
3. **Deprecated `useMetamask()` hook** — Old API with inconsistent persistence behavior

**Before (Broken):**
```jsx
// client/src/main.jsx
<ThirdwebProvider
  activeChain={Sepolia}
  clientId="67f9d109194f7343d2c9a621f0ef549f"
>
```

```jsx
// client/src/context/index.jsx
import { useMetamask } from "@thirdweb-dev/react";
const connect = useMetamask(); // Deprecated hook
```

### ✅ The Fix

**1. Updated `client/src/main.jsx`:**
```jsx
import { ThirdwebProvider, metamaskWallet, coinbaseWallet, walletConnect } from "@thirdweb-dev/react";

<ThirdwebProvider
  activeChain={Sepolia}
  clientId="67f9d109194f7343d2c9a621f0ef549f"
  autoConnect={true}                          // Auto-reconnect on refresh
  supportedWallets={[                         // Define supported wallets
    metamaskWallet({ recommended: true }),
    coinbaseWallet(),
    walletConnect(),
  ]}
  dAppMeta={{                                 // dApp metadata for wallet display
    name: "Raise Hive",
    description: "Blockchain-powered crowdfunding platform",
    url: "https://raisehive.io",
  }}
>
```

**2. Updated `client/src/context/index.jsx`:**
```jsx
import {
  useAddress,
  useContract,
  useConnect,
  useConnectionStatus,
  useContractWrite,
  metamaskWallet,
} from "@thirdweb-dev/react";

const metamaskConfig = metamaskWallet();

// Inside StateContextProvider:
const connect = useConnect();
const connectionStatus = useConnectionStatus();
const connectWithMetamask = () => connect(metamaskConfig);
```

### 🔧 How It Works Now

1. **On connect**: Thirdweb stores wallet connection info in localStorage
2. **On page refresh**: `autoConnect={true}` reads localStorage and auto-reconnects
3. **On route change**: React context preserves wallet state across navigation
4. **Connection status**: `connectionStatus` provides real-time state (`connecting`, `connected`, `disconnected`)

### 🧪 How to Test

1. Start the application (`npm start` in client folder)
2. Click "Connect Wallet" and approve in MetaMask
3. Verify the UI shows your wallet address
4. **Refresh the page** — wallet should remain connected
5. **Navigate to different pages** — wallet should stay connected
6. Open browser DevTools → Application → localStorage → verify `thirdweb:` keys exist

### 📁 Files Changed
- `client/src/main.jsx`
- `client/src/context/index.jsx`

---

## Bug #2: Transaction Feedback Bug

### 🐛 The Problem
ETH transactions are sent to the blockchain, but the frontend does not reliably display success or failure status, leaving the UI stuck in a loading state or navigating away without feedback.

**Symptoms:**
- User initiates a donation/withdraw/delete transaction
- MetaMask popup appears and user confirms or rejects
- If rejected: UI navigates away anyway, no error message
- If confirmed: No success toast, just navigates away
- Loading spinner never stops if transaction fails

### 🔍 Root Cause

**1. `context/index.jsx` - `donate()` function had no feedback:**
```jsx
// BEFORE (Broken)
const donate = async (pId, amount) => {
  try {
    const data = await contract.call("donateToCampaign", [pId], {
      value: ethers.utils.parseEther(amount),
    });
    return data;  // No success toast
  } catch (err) {
    console.log("Error occured while making donation", err);
    // No error toast, returns undefined
  }
};
```

**2. `CampaignDetails.jsx` - `handleDonate()` didn't check result:**
```jsx
// BEFORE (Broken)
const handleDonate = async () => {
  setIsLoading(true);
  await donate(state.pId, amount);  // Result ignored
  navigate("/");                     // Always navigates
  setIsLoading(false);
};
```

### ✅ The Fix

**1. Updated `context/index.jsx` - All transaction functions now:**
- Return `{ success: true/false, data/error }` object
- Show appropriate toast notifications
- Detect user rejection (MetaMask cancel) vs actual errors

```jsx
// AFTER (Fixed)
const donate = async (pId, amount) => {
  try {
    const data = await contract.call("donateToCampaign", [pId], {
      value: ethers.utils.parseEther(amount),
    });
    toast.success("Donation successful! Thank you for your support.");
    return { success: true, data };
  } catch (err) {
    if (err?.code === 4001 || err?.code === "ACTION_REJECTED") {
      toast.error("Transaction cancelled by user.");
    } else {
      toast.error("Donation failed. Please try again.");
    }
    return { success: false, error: err };
  }
};
```

**2. Updated `CampaignDetails.jsx` - All handlers now:**
- Validate input before transaction
- Check `result?.success` before navigating
- Stay on page if transaction fails (so user can retry)
- Delay navigation to show success toast

```jsx
// AFTER (Fixed)
const handleDonate = async () => {
  if (!amount || parseFloat(amount) <= 0) {
    toast.error("Please enter a valid donation amount.");
    return;
  }
  
  setIsLoading(true);
  const result = await donate(state.pId, amount);
  setIsLoading(false);
  
  if (result?.success) {
    setTimeout(() => navigate("/"), 1500);  // Delay for toast visibility
  }
  // On failure, stay on page so user can retry
};
```

### 🔧 Functions Fixed

| Function | File | Changes |
|----------|------|---------|
| `donate()` | `context/index.jsx` | Added success/error toasts, return object |
| `deleteCampaign()` | `context/index.jsx` | Added user rejection detection, return object |
| `payOutToCampaignTeam()` | `context/index.jsx` | Added user rejection detection, return object |
| `handleDonate()` | `CampaignDetails.jsx` | Input validation, check result, conditional navigate |
| `handleDelete()` | `CampaignDetails.jsx` | Check result before navigate |
| `handleWithdraw()` | `CampaignDetails.jsx` | Check result before navigate |

### 🧪 How to Test

1. Start the application
2. Connect wallet and go to a campaign details page
3. **Test successful donation:**
   - Enter amount (e.g., 0.001 ETH)
   - Click Donate → Confirm in MetaMask
   - Should see green "Donation successful!" toast
   - Navigates to home after 1.5 seconds

4. **Test cancelled transaction:**
   - Click Donate → Click "Reject" in MetaMask
   - Should see red "Transaction cancelled by user" toast
   - Should stay on same page (not navigate away)

5. **Test invalid input:**
   - Leave amount empty or enter 0
   - Click Donate
   - Should see red "Please enter a valid donation amount" toast

### 📁 Files Changed
- `client/src/context/index.jsx`
- `client/src/pages/CampaignDetails.jsx`

---

## Bug #3: Thirdweb Storage Upload Limit (402 Error)

### 🐛 The Problem
When creating a campaign, users were required to upload images via Thirdweb's IPFS storage. This failed with a 402 Payment Required error because the free tier storage limit was exceeded.

**Error:**
```
POST https://storage.thirdweb.com/ipfs/upload 402 (Payment Required)
Error: Upload failed with status 402 - {"error":"Storage upload limit exceeded. Please upgrade your plan to upload more files."}
```

### 🔍 Root Cause
The `CreateCampaign.jsx` component used `useStorageUpload` from Thirdweb to upload images to IPFS. The free tier has limited storage, and once exceeded, all uploads fail.

**Before (Broken):**
```jsx
import { MediaRenderer, useStorageUpload } from "@thirdweb-dev/react";
import { useDropzone } from "react-dropzone";

const { mutateAsync: upload } = useStorageUpload();
const onDrop = useCallback(async (acceptedFiles) => {
  const _uris = await upload({ data: acceptedFiles }); // 402 Error!
  setUris(_uris);
}, [upload]);
```

### ✅ The Fix
Removed Thirdweb storage dependency entirely. Users now paste image URLs directly (from Imgur, Cloudinary, or any image hosting service).

**After (Fixed):**
```jsx
const [imageUrl, setImageUrl] = useState("");

const handleAddImage = () => {
  if (imageUrl.trim()) {
    setForm({ ...form, image: [...form.image, imageUrl.trim()] });
    setImageUrl("");
    toast.success("Image URL added!");
  }
};
```

### 🔧 Changes Made
1. Removed `useStorageUpload`, `MediaRenderer`, `useDropzone` imports
2. Removed file upload dropzone UI
3. Added simple URL input field with preview
4. Users can add multiple image URLs
5. Image preview with remove button

### 🧪 How to Test
1. Go to Create Campaign page
2. Fill in campaign details
3. Paste an image URL (e.g., from https://imgur.com)
4. Click "Add" - image preview should appear
5. Submit campaign - should work without 402 error

### 📁 Files Changed
- `client/src/pages/CreateCampaign.jsx`

---

## Bug #4: Create Campaign - Missing Wallet/Contract Checks

### 🐛 The Problem
When creating a campaign, if wallet wasn't connected or contract wasn't loaded (wrong network), the transaction would fail silently or show generic errors.

### ✅ The Fix
Added explicit checks before attempting transactions:

```jsx
const publishCampaign = async (form) => {
  if (!address) {
    toast.error("Please connect your wallet first.");
    return { success: false, error: "Wallet not connected" };
  }
  if (!contract) {
    toast.error("Contract not loaded. Please switch to Sepolia network and refresh.");
    return { success: false, error: "Contract not loaded" };
  }
  // ... proceed with transaction
};
```

### 📁 Files Changed
- `client/src/context/index.jsx` (publishCampaign, donate functions)

---

---

## Bug #5: Smart Contract Revert Handling

### 🐛 The Problem
When a smart contract call fails (revert, gas issue, or invalid input), the error was not properly captured or surfaced to the user. Users only saw generic messages like "Donation failed" instead of the actual reason.

**Examples of hidden errors:**
- `"Deadline must be in the future"` → Showed as "Failed to create campaign"
- `"No campaign exist with this ID"` → Showed as "Donation failed"
- `"Unauthorized Entity"` → Showed as generic error
- `"Funds withdrawed before"` → No specific feedback
- Gas estimation failures → Generic error

### 🔍 Root Cause
The catch blocks only checked for user rejection (code 4001) and showed generic messages for everything else:

**Before (Broken):**
```jsx
} catch (error) {
  if (error?.code === 4001) {
    toast.error("Transaction cancelled by user.");
  } else {
    toast.error("Donation failed. Please try again.");  // Generic!
  }
}
```

### ✅ The Fix
Created a utility function `extractContractError()` that:
1. Detects user rejection (MetaMask cancel)
2. Extracts revert reasons from multiple error formats
3. Maps technical messages to user-friendly ones
4. Handles custom Solidity errors (LowEtherAmount, DeadLine)
5. Detects gas estimation failures, insufficient funds, network errors

**After (Fixed):**
```jsx
const extractContractError = (error) => {
  // User rejected
  if (error?.code === 4001 || error?.code === "ACTION_REJECTED") {
    return { type: "user_rejected", message: "Transaction cancelled by user." };
  }

  // Extract revert reason from various formats
  let revertReason = error?.reason || error?.error?.message || error?.data?.message;
  
  // Parse from error.message if needed
  if (!revertReason && error?.message) {
    const match = error.message.match(/reason="([^"]+)"/);
    if (match) revertReason = match[1];
  }

  // Map to user-friendly messages
  const friendlyMessages = {
    "Deadline must be in the future": "The deadline must be a future date.",
    "No campaign exist with this ID": "This campaign doesn't exist or has been deleted.",
    "Unauthorized Entity": "You don't have permission to perform this action.",
    // ... more mappings
  };

  return { message: friendlyMessages[revertReason] || revertReason };
};
```

### 🔧 Error Types Handled

| Error Type | Example | User Message |
|------------|---------|--------------|
| User rejection | MetaMask cancel | "Transaction cancelled by user." |
| Contract revert | `require()` failed | Actual revert reason |
| Custom error | `LowEtherAmount` | "Donation amount must be greater than 0." |
| Gas estimation | UNPREDICTABLE_GAS_LIMIT | "Transaction would fail. Please check your input." |
| Insufficient funds | Not enough ETH | "Insufficient funds in your wallet." |
| Network error | Connection issue | "Network error. Please check your connection." |

### 🧪 How to Test
1. Try to create a campaign with a past deadline
   - Should see: "The deadline must be a future date."
2. Try to donate to a non-existent campaign
   - Should see: "This campaign doesn't exist or has been deleted."
3. Try to delete someone else's campaign
   - Should see: "You don't have permission to perform this action."
4. Try to withdraw from already-withdrawn campaign
   - Should see: "Funds have already been withdrawn from this campaign."

### 📁 Files Changed
- `client/src/context/index.jsx` (added `extractContractError` utility, updated all catch blocks)

---

## Summary of All Fixes

| Bug | Issue | Status |
|-----|-------|--------|
| #1 | MetaMask connection lost on refresh | ✅ Fixed |
| #2 | Transaction feedback missing | ✅ Fixed |
| #3 | Thirdweb storage 402 error | ✅ Fixed |
| #4 | Missing wallet/contract checks | ✅ Fixed |
| #5 | Smart contract revert handling | ✅ Fixed |

---

*More bug fixes will be documented below as they are resolved.*
 