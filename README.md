# 🧪 Token-Gated Drug Trial Access

Welcome to a revolutionary Web3 platform that democratizes access to experimental drug trials! This project addresses the real-world problem of opaque, centralized, and potentially biased participant selection in clinical trials. By leveraging the Stacks blockchain and Clarity smart contracts, it enables token-gated entry, transparent prioritization based on verifiable on-chain health profiles, and secure data handling—ensuring fairer opportunities for patients while maintaining privacy and compliance.

## ✨ Features

🔒 Token-gated enrollment: Hold specific NFTs or tokens to qualify for trial access.
📊 On-chain health profiles: Users upload encrypted health data hashes for automated prioritization.
🏆 Priority scoring: Algorithmic ranking based on health metrics, trial fit, and diversity goals.
🛡️ Privacy-preserving verification: Zero-knowledge proofs for health data without revealing sensitive info.
📈 Trial management dashboard: Admins (e.g., pharma companies) can monitor and approve participants on-chain.
✅ Immutable audit trails: All selections and rejections logged transparently on the blockchain.
🚫 Fraud prevention: Detect and penalize duplicate or falsified profiles.
🌍 Global accessibility: Decentralized system reduces geographic and socioeconomic barriers.

## 🛠 How It Works

**For Patients/Participants**

- Mint or acquire an access token/NFT via the TokenMinter contract.
- Create an on-chain health profile by submitting a hash of your medical data through the HealthProfileRegistry.
- Apply to a trial by calling enroll-participant on the TrialEnrollment contract, which triggers priority calculation via the PriorityScorer.
- If selected, use the VerificationOracle to confirm eligibility without exposing data.
- Track status via the ParticipantDashboard contract.

**For Trial Administrators (e.g., Pharma Companies)**

- Deploy a new trial using the TrialFactory contract, setting criteria and token requirements.
- Review prioritized applicants through the AdminGovernance contract.
- Finalize selections with immutable logging in the AuditTrail contract.
- Manage disputes or updates via the DisputeResolution contract.

**Core Mechanics**

- Health data is hashed and stored off-chain (e.g., IPFS), with only proofs on-chain for privacy.
- Prioritization uses a scoring system: e.g., higher scores for matching conditions, underrepresented demographics, or token staking duration.
- The system involves 8 smart contracts for modularity, security, and scalability.

## 📜 Smart Contracts Overview

This project utilizes 8 Clarity smart contracts on the Stacks blockchain for robust functionality:

1. **TokenMinter.clar**: Handles minting and distribution of access tokens/NFTs required for gating.
2. **HealthProfileRegistry.clar**: Registers and updates user health profile hashes with timestamping.
3. **PriorityScorer.clar**: Computes participant scores based on trial criteria and profile data.
4. **TrialFactory.clar**: Creates new trial instances with customizable parameters (e.g., slots, deadlines).
5. **TrialEnrollment.clar**: Manages applications, token checks, and initial filtering.
6. **VerificationOracle.clar**: Integrates zero-knowledge proofs for health data validation.
7. **AdminGovernance.clar**: Allows authorized admins to oversee trials, approve/reject, and set rules.
8. **AuditTrail.clar**: Logs all actions immutably for transparency and compliance audits.
9. **DisputeResolution.clar**: (Optional extension) Handles appeals or fraud claims with voting mechanisms.

These contracts interact seamlessly: e.g., Enrollment calls Scorer, which queries Registry, all gated by TokenMinter.

## 🚀 Getting Started

- Install the Clarity SDK and Stacks wallet.
- Deploy contracts to a Stacks testnet.
- Integrate with a frontend (e.g., React) for user-friendly interactions.
- Test end-to-end: Mint token → Register profile → Enroll in trial → Verify selection.

This setup solves inefficiencies in traditional trials by making the process transparent, inclusive, and tamper-proof—potentially accelerating medical breakthroughs!