const hre = require("hardhat");

async function main() {
  const [owner] = await hre.ethers.getSigners();

  // Replace with your deployed contract address
  const CONTRACT_ADDRESS = "0xEcc676c563065AC30E95e6A9692aa4930f4A3d5B";

  const contract = await hre.ethers.getContractAt("AwesomeGame", CONTRACT_ADDRESS);

  console.log("--- Task 4: mint and mintBatch ---\n");

  // mint: give owner 500 more GOLD (id=0)
  const tx1 = await contract.mint(owner.address, 0, 500, "0x");
  await tx1.wait();
  console.log("mint() tx hash:", tx1.hash);

  // mintBatch: give owner 200 SILVER (id=1) and 50 SWORD (id=2) at once
  const tx2 = await contract.mintBatch(
    owner.address,
    [1, 2],      // token ids
    [200, 50],   // amounts
    "0x"
  );
  await tx2.wait();
  console.log("mintBatch() tx hash:", tx2.hash);

  // Check balances
  const goldBal   = await contract.balanceOf(owner.address, 0);
  const silverBal = await contract.balanceOf(owner.address, 1);
  const swordBal  = await contract.balanceOf(owner.address, 2);
  console.log("\nBalances after minting:");
  console.log("  GOLD:  ", goldBal.toString());
  console.log("  SILVER:", silverBal.toString());
  console.log("  SWORD: ", swordBal.toString());

  
  console.log("\n--- Task 5: safeTransferFrom and safeBatchTransferFrom ---\n");

  const RECIPIENT = "0xf16095EEFBA8B88fe92180c1aca76B17ea68B101";

  // safeTransferFrom: send 10 GOLD (id=0) to recipient
  const tx3 = await contract.safeTransferFrom(
    owner.address,
    RECIPIENT,
    0,      // GOLD
    10,     // amount
    "0x"
  );
  await tx3.wait();
  console.log("safeTransferFrom() tx hash:", tx3.hash);

  // safeBatchTransferFrom: send 5 SILVER (id=1) and 1 SHIELD (id=3)
  const tx4 = await contract.safeBatchTransferFrom(
    owner.address,
    RECIPIENT,
    [1, 3],    // SILVER, SHIELD
    [5, 1],    // amounts
    "0x"
  );
  await tx4.wait();
  console.log("safeBatchTransferFrom() tx hash:", tx4.hash);

  // Verify recipient balances
  const recipientGold   = await contract.balanceOf(RECIPIENT, 0);
  const recipientSilver = await contract.balanceOf(RECIPIENT, 1);
  const recipientShield = await contract.balanceOf(RECIPIENT, 3);
  console.log("\nRecipient balances after transfer:");
  console.log("  GOLD:  ", recipientGold.toString());
  console.log("  SILVER:", recipientSilver.toString());
  console.log("  SHIELD:", recipientShield.toString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });