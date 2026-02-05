# Cross-Component Interaction Matrix

## Overview

The interaction engine monitors all component positions and detects when specific combinations create risk conditions. Each interaction has a machine-evaluable trigger condition, a severity level, and actionable guidance.

There are **18 documented interactions**: 3 RED (critical), 15 YELLOW (significant).

The interaction engine runs on every state change and only considers **enabled** components. Disabled components are treated as absent — their positions do not trigger interactions.

---

## RED Severity — Critical Exposure

### 1. Liability Cap Bypass
- **ID:** `int_cap_bypass`
- **Components:** `triggers` + `cap`
- **Trigger:** `triggers.position <= 2 AND cap.position == 0`
- **Condition in words:** Breach-based trigger AND unlimited/LOL-excluded indemnification
- **Risk:** Breach-of-contract damages flow through indemnification instead of general liability framework. Since indemnification is excluded from the LOL cap, this creates an uncapped pathway for breach damages — effectively nullifying the liability cap for any claim that can be characterized as a breach giving rise to indemnification. This is the single most litigated interaction in commercial indemnification.
- **Recommendation:** Either narrow the triggers to fault-based (position ≥ 3) or include indemnification within the general LOL cap (position ≥ 3). If both broad triggers and LOL exclusion are desired, implement a separate indemnification-specific super-cap.

### 2. Consequential Damages Pathway
- **ID:** `int_consequential_pathway`
- **Components:** `scope` + `cap`
- **Trigger:** `scope.position == 0 AND cap.position <= 1`
- **Condition in words:** Scope includes consequential damages AND indemnification is unlimited or has super-cap
- **Risk:** Indemnification becomes the sole or primary pathway to consequential damage recovery. Since consequential damages are typically waived in the general LOL, every loss is incentivized to be characterized as falling within an indemnification trigger to access the consequential recovery pathway. Consequential damages (lost profits, lost business) routinely dwarf direct damages by 10-100x.
- **Recommendation:** Either narrow the scope to exclude consequential damages (position ≥ 1) or include indemnification within the consequential damages waiver. Alternatively, maintain the broad scope but implement a separate cap on consequential damage recovery through indemnification.

### 3. OSS Copyleft Bomb
- **ID:** `int_oss_copyleft`
- **Components:** `ip.openSource` + `ip.rightsCovered`
- **Trigger:** `ip.openSource.position >= 3 AND ip.rightsCovered.position <= 2`
- **Condition in words:** OSS excluded from IP indemnification AND broad copyright coverage
- **Risk:** Excluding open-source from IP indemnification while maintaining broad copyright coverage creates an interpretive conflict. A copyleft license violation (e.g., GPL violation) is a copyright infringement claim — it falls within "copyright infringement" (covered) but is carved out by the OSS exclusion. This creates litigation over which provision controls and may result in no coverage for the commercially most significant open-source risk: forced disclosure of proprietary source code.
- **Recommendation:** Either include OSS in IP coverage (position ≤ 2) or narrow copyright coverage to exclude OSS-related claims. Alternatively, address OSS risk through a separate representation and compliance regime rather than carving it out of indemnification.

---

## YELLOW Severity — Significant Concern

### 4. Remedy Gap
- **ID:** `int_remedy_gap`
- **Components:** `exclusivity` + `triggers`
- **Trigger:** `exclusivity.position >= 2 AND triggers.position >= 3`
- **Condition in words:** Indemnification is exclusive remedy AND triggers are fault-based only
- **Risk:** Claims that don't meet the fault threshold (negligence, gross negligence, willful misconduct) have no contractual remedy. For example, if indemnification requires "willful misconduct" and is the sole remedy, a negligent breach causing significant harm has no available remedy. The gap is invisible in the contract text but becomes apparent when a claim arises.
- **Recommendation:** Either broaden triggers to include breach-based events (position ≤ 2) or make indemnification non-exclusive (position ≤ 1) so other remedies remain available for claims outside the indemnification triggers.

### 5. Uncapped Defense Costs
- **ID:** `int_uncapped_defense`
- **Components:** `obligation` + `cap`
- **Trigger:** `obligation.position == 0 AND cap.position == 0`
- **Condition in words:** Duty to defend AND unlimited indemnification
- **Risk:** The duty to defend is a performance obligation — it requires paying defense costs as incurred, not a damages liability subject to LOL caps. Standard LOL clauses that limit "liability for damages" may not restrict defense cost obligations. The indemnitor could be required to spend $2-5M defending a patent case regardless of any liability cap in the contract. This "double exposure" (uncapped defense performance + capped damages liability) is often unintended.
- **Recommendation:** Add an explicit performance obligation cap: "Indemnitor is not required to spend more than $X pursuant to this Section, including attorneys' fees, court costs, settlements, and judgments." This caps performance, not just damages liability.

### 6. Permanent Open-Ended Exposure
- **ID:** `int_permanent_exposure`
- **Components:** `survival` + `cap`
- **Trigger:** `survival.position == 0 AND cap.position <= 1`
- **Condition in words:** Indefinite survival AND unlimited or high-cap indemnification
- **Risk:** Creates a permanent contingent liability that can never be fully reserved against or booked as closed. From an accounting perspective, the exposure persists on the balance sheet indefinitely. From an insurance perspective, obtaining tail coverage for indefinite obligations is expensive or unavailable. From an M&A perspective, open-ended indemnification obligations are a significant risk factor in due diligence and may reduce enterprise value.
- **Recommendation:** Set a finite survival period (position ≥ 2) or implement a declining cap (general cap position 5) so exposure decreases over time. At minimum, align survival with the longest applicable statute of limitations plus a reasonable buffer.

### 7. Procedural Trap
- **ID:** `int_procedural_trap`
- **Components:** `notice` + `obligation`
- **Trigger:** `notice.position >= 4 AND obligation.position <= 1`
- **Condition in words:** Strict forfeiture notice AND strong indemnification obligation
- **Risk:** A robust indemnification obligation (defend + indemnify + hold harmless) is functionally weakened by strict notice requirements that result in complete forfeiture upon any failure to meet the deadline — even by one day. The indemnification looks protective on paper but a single missed deadline eliminates all rights regardless of the merits. The practical value of the indemnification is only as good as the indemnitee's internal processes for routing and responding to claims within the notice period.
- **Recommendation:** Use a prejudice standard (position 0-1) where late notice only reduces the obligation to the extent the indemnitor was actually harmed by the delay. If strict notice is required, extend the deadline to at least 30 days.

### 8. Claim Characterization Incentive
- **ID:** `int_characterization_incentive`
- **Components:** `exclusivity` + `cap`
- **Trigger:** `exclusivity.position >= 2 AND cap.position == 0`
- **Condition in words:** Exclusive remedy AND unlimited indemnification
- **Risk:** When indemnification is the exclusive remedy and is uncapped while general contract liability is capped, Party A is strongly incentivized to characterize every loss as falling within an indemnification trigger to access the unlimited recovery pathway. This creates interpretive disputes about whether a given loss is "covered" by the indemnification and may lead to litigation over claim characterization rather than claim substance.
- **Recommendation:** Either make indemnification non-exclusive (position ≤ 1) or include it within the general LOL (cap position ≥ 3). Having both exclusive remedy and uncapped exposure creates a structural imbalance.

### 9. IP Litigation Lock-in
- **ID:** `int_ip_litigation_lockin`
- **Components:** `ip.rightsCovered` + `ip.remediation`
- **Trigger:** `ip.rightsCovered.position <= 2 AND ip.remediation.position == 5`
- **Condition in words:** Broad IP coverage AND no remediation rights
- **Risk:** Broad IP indemnification without remediation rights (modify, replace, procure license) creates a pure litigation/payment mechanism. There is no contractual path to resolve the underlying infringement — the only exit is a judgment, settlement, or the claimant's voluntary withdrawal. This can lead to protracted and expensive litigation with no mechanism for practical resolution. Patent cases average 2-3 years through trial.
- **Recommendation:** Always include remediation options (position ≤ 3). At minimum, the indemnitor should have the option to procure a license or modify the deliverable for non-infringement.

### 10. Settlement + Estoppel Risk
- **ID:** `int_settlement_estoppel`
- **Components:** `settlementConsent` + `defenseControl`
- **Trigger:** `settlementConsent.position >= 3 AND defenseControl.position >= 3`
- **Condition in words:** Indemnitor can admit liability in settlements AND has sole defense control
- **Risk:** When the indemnitor has sole defense control AND sole settlement discretion including the ability to admit liability, the indemnitee has no ability to prevent admissions that create collateral estoppel in related litigation. The indemnitor could settle one claim by admitting facts that prejudice the indemnitee in other, unrelated matters. This is particularly dangerous for IP claims where an admission of infringement in one case can affect the indemnitee's entire product portfolio.
- **Recommendation:** Require consent for settlements that include non-monetary terms or admissions of liability (settlement consent position ≤ 2). At minimum, prohibit settlements that include admissions of liability by the indemnitee.

### 11. Insurance Gap
- **ID:** `int_insurance_gap`
- **Components:** `insurance` + `cap`
- **Trigger:** `insurance.position >= 3 AND cap.position >= 4`
- **Condition in words:** No insurance backstop AND low indemnification cap
- **Risk:** No insurance requirement combined with a low cap means the indemnification is only as good as Party B's balance sheet and willingness to pay. If Party B becomes insolvent, disputes the claim, or simply cannot pay, Party A's recovery may be zero. The indemnification provides contractual comfort but no financial assurance.
- **Recommendation:** Either require commercially reasonable insurance (position ≤ 2) or raise the indemnification cap (position ≤ 2) to provide meaningful financial protection. For significant contracts, consider requiring both.

### 12. Direct Claim Gap
- **ID:** `int_direct_claim_gap`
- **Components:** `triggers` + `exclusivity`
- **Trigger:** `triggers.position >= 3 AND exclusivity.position >= 2`
- **Condition in words:** Third-party claims only triggers AND exclusive remedy
- **Risk:** If indemnification triggers are limited to third-party claims AND indemnification is the exclusive remedy, direct claims between the parties (breach of contract, breach of warranty) may fall into a remedy gap. The indemnification doesn't cover direct claims (triggers don't include them), but the exclusivity provision may prevent pursuing other remedies for matters "relating to" the covered subject matter. This gap is often invisible until a direct claim arises.
- **Recommendation:** Either broaden triggers to include breach-based events (position ≤ 2) or make indemnification non-exclusive (position ≤ 1) so direct claims can be pursued under general contract remedies.

### 13. Broad Exclusions + Foreseeable Use
- **ID:** `int_broad_exclusions`
- **Components:** `ip.exclusions` + `ip.rightsCovered`
- **Trigger:** `ip.exclusions.position >= 4 AND ip.rightsCovered.position <= 2`
- **Condition in words:** Comprehensive IP exclusions AND broad IP rights coverage
- **Risk:** The indemnification appears robust (all IP rights covered) but is functionally narrow (most real-world claims fall within an exclusion). The combination exclusion is particularly problematic because most technology products are used in combination with other technology — a broad combination exclusion can effectively nullify the IP indemnification for patent claims. The result is an indemnification that provides a false sense of security.
- **Recommendation:** Narrow the exclusions (position ≤ 3) to the standard three: modifications by indemnitee, combinations not provided by indemnitor, use outside specifications. If broader exclusions are necessary, add a "foreseeable combination" carve-out that preserves coverage for combinations the indemnitor knows or should know will occur.

### 14. Enhanced Damages Exposure
- **ID:** `int_enhanced_damages`
- **Components:** `ip.damages` + `cap`
- **Trigger:** `ip.damages.position == 0 AND cap.position == 0`
- **Condition in words:** Full IP damages including treble AND unlimited indemnification
- **Risk:** Full IP damages (including treble damages for willful patent infringement under 35 U.S.C. § 284) combined with uncapped indemnification creates the maximum possible IP exposure. A single adverse patent verdict with willful infringement finding could result in trebled damages that far exceed the total contract value. Willful infringement is found in approximately 20% of patent trials.
- **Recommendation:** Either exclude enhanced/treble damages from IP scope (position ≥ 2) or implement a cap on IP indemnification (cap position ≥ 2). If both full IP damages and no cap are desired, ensure insurance requirements (insurance position ≤ 1) provide adequate backstop.

### 15. Contributory Fault + IP Risk
- **ID:** `int_contrib_fault_ip`
- **Components:** `contributoryFault` + `ip.rightsCovered`
- **Trigger:** `contributoryFault.position >= 2 AND ip.rightsCovered.position <= 2`
- **Condition in words:** Contributory negligence bar AND broad IP coverage
- **Risk:** If indemnification is barred by any contributory fault of the indemnitee, and IP indemnification is broad, the indemnitor can argue that the indemnitee's use of the product (which is the very activity IP indemnification is designed to protect) constitutes "contributing" to the infringement claim. This creates a circular argument: the indemnitee can only be infringed upon if they're using the product, and using the product "contributes" to the infringement, which bars indemnification.
- **Recommendation:** Use comparative fault (position 1) instead of contributory negligence bar, or add an explicit carve-out: "The indemnitee's authorized use of the deliverable shall not constitute contributory fault for purposes of this Section."

### 16. Survival + IP Patent Risk
- **ID:** `int_survival_patent`
- **Components:** `survival` + `ip.rightsCovered`
- **Trigger:** `survival.position >= 3 AND ip.rightsCovered.position <= 3`
- **Condition in words:** Short survival (≤ 3 years) AND patent coverage
- **Risk:** Patent claims routinely surface 3-5+ years after product deployment due to: the 6-year damages lookback period (35 U.S.C. § 286), the lag between patent filing and issuance (average 22+ months), the time required for NPEs to identify and assert patents, and continuation applications that can target products years after filing. A 1-3 year survival period will expire before the most statistically likely patent claims are even filed, leaving the indemnitee unprotected during the highest-risk period.
- **Recommendation:** For contracts that include patent indemnification, set survival to at least 5 years (position ≤ 2) or align with the applicable statute of limitations plus buffer (position 1). For critical technology contracts, consider indefinite survival for IP claims specifically.

### 17. Declining Cap + Breach Trigger
- **ID:** `int_declining_cap`
- **Components:** `cap` + `triggers`
- **Trigger:** `cap.position == 5 AND triggers.position <= 2`
- **Condition in words:** Declining cap AND breach-based triggers
- **Risk:** A declining cap combined with breach-based triggers creates a perverse incentive: as the cap decreases annually, the indemnitor's cost of breaching decreases proportionally. The indemnitor has maximum incentive to perform in Year 1 (highest cap) and decreasing incentive in subsequent years — the opposite of what parties typically intend. In a 5-year contract with straight-line depreciation, the cap in Year 5 is only 20% of the original value.
- **Recommendation:** Either use a fixed cap (position 2-4) that doesn't erode over time, or narrow the triggers to fault-based (position ≥ 3) where the declining cap reflects the decreasing probability of latent claims rather than the decreasing cost of breach.

### 18. Performance Obligation vs. Damages Distinction
- **ID:** `int_performance_obligation`
- **Components:** `obligation` + `cap` + `defenseControl`
- **Trigger:** `obligation.position == 0 AND cap.position >= 3 AND defenseControl.position <= 2`
- **Condition in words:** Duty to defend AND general LOL applies AND indemnitee controls or participates in defense
- **Risk:** When the indemnitor has a duty to defend (a performance obligation), the contract includes a standard LOL cap, and the indemnitee controls or participates in the defense, the indemnitor's defense spending may not count toward the cap because it's performance of a contractual obligation, not liability for damages. The indemnitor could spend 5x the cap amount on defense costs and then face additional liability up to the full cap if it breaches any other obligation — "double exposure" that is often completely unintended.
- **Recommendation:** Add an explicit performance obligation cap that limits total spending on defense, or explicitly state that defense costs count toward the LOL cap. Address this gap directly rather than relying on the general LOL to cover it.

---

## Interaction Trigger Quick Reference

| ID | Components | Trigger | Severity |
|----|-----------|---------|----------|
| int_cap_bypass | triggers, cap | triggers ≤ 2 AND cap == 0 | 🔴 RED |
| int_consequential_pathway | scope, cap | scope == 0 AND cap ≤ 1 | 🔴 RED |
| int_oss_copyleft | ip.openSource, ip.rightsCovered | ip.openSource ≥ 3 AND ip.rightsCovered ≤ 2 | 🔴 RED |
| int_remedy_gap | exclusivity, triggers | exclusivity ≥ 2 AND triggers ≥ 3 | 🟡 YELLOW |
| int_uncapped_defense | obligation, cap | obligation == 0 AND cap == 0 | 🟡 YELLOW |
| int_permanent_exposure | survival, cap | survival == 0 AND cap ≤ 1 | 🟡 YELLOW |
| int_procedural_trap | notice, obligation | notice ≥ 4 AND obligation ≤ 1 | 🟡 YELLOW |
| int_characterization_incentive | exclusivity, cap | exclusivity ≥ 2 AND cap == 0 | 🟡 YELLOW |
| int_ip_litigation_lockin | ip.rightsCovered, ip.remediation | ip.rightsCovered ≤ 2 AND ip.remediation == 5 | 🟡 YELLOW |
| int_settlement_estoppel | settlementConsent, defenseControl | settlementConsent ≥ 3 AND defenseControl ≥ 3 | 🟡 YELLOW |
| int_insurance_gap | insurance, cap | insurance ≥ 3 AND cap ≥ 4 | 🟡 YELLOW |
| int_direct_claim_gap | triggers, exclusivity | triggers ≥ 3 AND exclusivity ≥ 2 | 🟡 YELLOW |
| int_broad_exclusions | ip.exclusions, ip.rightsCovered | ip.exclusions ≥ 4 AND ip.rightsCovered ≤ 2 | 🟡 YELLOW |
| int_enhanced_damages | ip.damages, cap | ip.damages == 0 AND cap == 0 | 🟡 YELLOW |
| int_contrib_fault_ip | contributoryFault, ip.rightsCovered | contributoryFault ≥ 2 AND ip.rightsCovered ≤ 2 | 🟡 YELLOW |
| int_survival_patent | survival, ip.rightsCovered | survival ≥ 3 AND ip.rightsCovered ≤ 3 | 🟡 YELLOW |
| int_declining_cap | cap, triggers | cap == 5 AND triggers ≤ 2 | 🟡 YELLOW |
| int_performance_obligation | obligation, cap, defenseControl | obligation == 0 AND cap ≥ 3 AND defenseControl ≤ 2 | 🟡 YELLOW |
