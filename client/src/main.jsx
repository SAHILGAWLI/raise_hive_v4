import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import { ThirdwebProvider, metamaskWallet, coinbaseWallet, walletConnect } from "@thirdweb-dev/react";
import { NextUIProvider } from "@nextui-org/react";
import { StateContextProvider } from "./context";
import { Sepolia } from "@thirdweb-dev/chains";
import App from "./App";
import "./index.css";
//
const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <ThirdwebProvider
    activeChain={Sepolia}
    clientId="67f9d109194f7343d2c9a621f0ef549f"
    autoConnect={true}
    supportedWallets={[
      metamaskWallet({ recommended: true }),
      coinbaseWallet(),
      walletConnect(),
    ]}
    dAppMeta={{
      name: "Raise Hive",
      description: "Blockchain-powered crowdfunding platform",
      url: "https://raisehive.io",
    }}
  >
    <Router>
      <StateContextProvider>
        <NextUIProvider>
          <App />
        </NextUIProvider>
      </StateContextProvider>
    </Router>
  </ThirdwebProvider>,
);
