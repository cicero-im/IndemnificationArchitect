# Indemnification Clause Architecture: Complete Knowledge Base v2.0

## TABLE OF CONTENTS

1. Complete Component Taxonomy (16 Components + Sub-components)
2. IP Indemnification Deep Dive (7 Sub-components)
3. Cross-Component Interaction Matrix (18 Interactions)
4. Limitation of Liability Integration Framework
5. Anti-Indemnity Statute Reference
6. Master Slider Algorithm
7. Clause Assembly Engine Specification
8. Data Model Schema

---

## 1. COMPLETE COMPONENT TAXONOMY

### Component 1: Obligation Type (Core Duty)

**Weight:** 0.08 | **ID:** `obligation`

The foundational verb(s) defining what the indemnifying party must do. Courts treat "defend," "indemnify," and "hold harmless" as imposing three legally distinct duties.

| Pos | Label | Short Label | Clause Fragment |
|-----|-------|-------------|-----------------|
| 0 | Defend, indemnify, and hold harmless | Defend + Indemnify + Hold Harmless | shall defend, indemnify, and hold harmless |
| 1 | Indemnify and hold harmless | Indemnify + Hold Harmless | shall indemnify and hold harmless |
| 2 | Indemnify only | Indemnify Only | shall indemnify |
| 3 | Hold harmless only | Hold Harmless Only | shall hold harmless |
| 4 | Best/reasonable efforts to compensate | Best Efforts | shall use commercially reasonable efforts to compensate |

**Position 0 — Defend + Indemnify + Hold Harmless**
- Party A Impact: Maximum protection. "Defend" triggers at point of claim (not judgment), creating immediate duty to pay defense costs as incurred. "Indemnify" covers reimbursement for all losses. "Hold harmless" in some jurisdictions adds prospective harm prevention beyond mere reimbursement. Combined, they ensure Party A has no out-of-pocket exposure at any stage of a claim.
- Party B Impact: Highest exposure. Must fund defense of even frivolous or baseless claims immediately upon notice, before any determination of liability. Defense costs in patent litigation average $2-5M through trial. The "defend" duty is a performance obligation — not a damages remedy — so some courts hold it is not subject to limitation of liability caps (see Tech Contracts analysis). This creates potentially uncapped exposure for defense costs even in contracts with express liability caps.
- Escape Hatch Risk: 🟡 MEDIUM
- Escape Hatch Note: The "defend" component is a performance obligation, not a damages liability. Standard limitation of liability clauses may not apply to defense cost obligations. An indemnitor seeking to cap defense costs needs a separate performance obligation cap: "Indemnitor is not required to spend more than $X pursuant to this Section, including attorneys' fees, court costs, settlements, and judgments."

**Position 1 — Indemnify + Hold Harmless**
- Party A Impact: Strong protection for losses but no affirmative duty from Party B to conduct or fund a defense. Party A must retain its own counsel, fund its own defense, and seek reimbursement. Significant cash-flow burden on Party A during the pendency of litigation.
- Party B Impact: No immediate cash-flow hit from defense costs. Reimbursement obligation triggered only when losses are quantified. Retains more control over when and how much to pay. Some jurisdictions may interpret "hold harmless" as broader than "indemnify" — imposing a duty to prevent harm, not just reimburse for it.
- Escape Hatch Risk: 🟢 LOW

**Position 2 — Indemnify Only**
- Party A Impact: Pure reimbursement mechanism. Party A bears all defense costs, manages its own litigation, and can only recover losses after they are finalized. No duty from Party B to act proactively.
- Party B Impact: Maximum timing control. No obligation to spend until losses are determined. Can challenge the reasonableness of Party A's claimed losses.
- Escape Hatch Risk: 🟢 LOW

**Position 3 — Hold Harmless Only**
- Party A Impact: Ambiguous protection. Courts are split on whether "hold harmless" is synonymous with "indemnify" or narrower. In jurisdictions that distinguish them, "hold harmless" may only require Party B to ensure Party A suffers no harm — which could be interpreted as either broader (prospective) or narrower (no affirmative reimbursement duty) than "indemnify." The ambiguity generally disfavors the party seeking protection.
- Party B Impact: Favorable ambiguity. If challenged, Party B can argue the narrower interpretation.
- Escape Hatch Risk: 🟢 LOW

**Position 4 — Best/Reasonable Efforts to Compensate**
- Party A Impact: Aspirational, not absolute. "Commercially reasonable efforts" gives Party B significant latitude and makes enforcement extremely difficult. Rarely provides meaningful recovery.
- Party B Impact: Maximum flexibility. The standard is subjective and highly deferential.
- Escape Hatch Risk: 🟢 LOW

---

### Component 2: Trigger Events

**Weight:** 0.13 | **ID:** `triggers`

The specific events, acts, or circumstances that give rise to the indemnification obligation.

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Any claim arising out of or relating to the Agreement | Any Claim (Broadest) |
| 1 | Claims arising from breach of any reps, warranties, or covenants | Breach of Reps/Warranties/Covenants |
| 2 | Claims arising from breach of specified reps or warranties | Specified Reps Only |
| 3 | Third-party claims from negligence or willful misconduct | Negligence / Willful Misconduct |
| 4 | Third-party claims from gross negligence or willful misconduct | Gross Negligence / Willful Misconduct |
| 5 | Third-party claims from willful misconduct or fraud only | Willful Misconduct / Fraud Only |
| 6 | Third-party claims from material breach, subject to cure period | Material Breach + Cure |

**Key Distinctions:**
- "Arising out of or relating to" is the broadest nexus language recognized by courts. "Arising out of" alone requires a causal connection. "Relating to" captures any connection, however attenuated. "Resulting from" requires a direct causal link and is the narrowest.
- "Breach of contract" triggers (Pos 0-2) are the primary escape hatch mechanism — they allow breach-of-contract damages to flow through indemnification rather than through general liability provisions.
- Fault-based triggers (Pos 3-6) are inherently narrower because they require proving a standard of care was breached, not just that a contractual commitment was unmet.
- The distinction between "negligence" (Pos 3), "gross negligence" (Pos 4), and "willful misconduct" (Pos 5) is jurisdictionally dependent. Some states do not recognize a distinct "gross negligence" standard.

**Escape Hatch Risk by Position:**
- Pos 0: 🔴 HIGH — Broadest possible trigger creates maximum escape hatch potential when combined with uncapped indemnification
- Pos 1: 🔴 HIGH — Breach-based trigger bypasses liability caps if indemnification is excluded from LOL
- Pos 2: 🟡 MEDIUM — Still breach-based but narrowed to specified provisions
- Pos 3-6: 🟢 LOW — Fault-based triggers don't create the same bypass mechanism

---

### Component 3: Scope of Covered Losses

**Weight:** 0.13 | **ID:** `scope`

What categories of loss the indemnification covers when triggered.

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | All losses including consequential, special, punitive & attorneys' fees | All Damages (Kitchen Sink) |
| 1 | Losses, damages, costs & attorneys' fees (excluding consequential/punitive) | Direct + Legal Fees |
| 2 | Direct losses, reasonable out-of-pocket costs & attorneys' fees | Direct + OOP + Legal Fees |
| 3 | Direct losses and reasonable out-of-pocket costs (no attorneys' fees) | Direct + OOP |
| 4 | Reasonable documented out-of-pocket costs only | Documented OOP Only |
| 5 | Direct damages only, excluding attorneys' fees and costs of defense | Direct Only (Narrowest) |

**Critical Distinctions:**
- Consequential damages (lost profits, lost business, lost data, reputational harm) often dwarf direct damages by 10-100x. Their inclusion or exclusion is often the highest-value negotiation point.
- Attorneys' fees in IP litigation can reach $2-5M through trial (AIPLA Economic Survey). Including or excluding them dramatically changes the practical value of the indemnification.
- Punitive damages are uninsurable in most jurisdictions. Including them in scope creates risk that cannot be transferred to insurance.
- The distinction between "losses suffered by the indemnitee" and "damages awarded to a third-party claimant" is critical. A third party may recover consequential damages (their lost profits), and the indemnified party paying those damages considers them a "direct loss" from their perspective. This creates an interpretive dispute about whether the consequential damages exclusion applies.

**Escape Hatch Analysis:**
- Pos 0 + LOL excludes consequential "except for indemnification" = 🔴 RED — Indemnification becomes the sole pathway to consequential damage recovery
- Pos 0 + LOL includes indemnification in consequential waiver = 🟡 YELLOW — Third-party consequential damages still flow through because they're "direct" to the indemnitee
- Pos 1-5 = 🟢 GREEN to 🟡 YELLOW depending on LOL interaction

---

### Component 4: IP Indemnification (Expanded — See Section 2 for Deep Dive)

**Weight:** 0.15 | **ID:** `ip`

IP indemnification is sufficiently complex that it is decomposed into 7 sub-components, each independently adjustable. See Section 2 for the complete deep dive.

---

### Component 5: Notice Requirements

**Weight:** 0.06 | **ID:** `notice`

Conditions regarding timing and form of notice the indemnitee must provide.

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Prompt notice; failure excused except to extent of actual prejudice | Prejudice Standard |
| 1 | Prompt written notice; failure excused except to extent of material prejudice | Material Prejudice Standard |
| 2 | Written notice within 30 days of becoming aware | 30-Day Notice |
| 3 | Written notice within 15 days of becoming aware | 15-Day Notice |
| 4 | Written notice within 10 business days; time is of the essence | 10-Day (Time of Essence) |
| 5 | Written notice within 10 business days; failure = complete forfeiture | 10-Day + Full Forfeiture |

**Key Distinctions:**
- The "prejudice standard" (Pos 0-1) is the most protective for the indemnitee. Even late notice doesn't eliminate the obligation — it only reduces it to the extent Party B was actually harmed by the delay. The burden of proving prejudice falls on the indemnitor.
- "Time is of the essence" (Pos 4) transforms the notice deadline from a guideline into a strict condition precedent. Courts interpret "time of the essence" as meaning exact compliance is required.
- "Complete forfeiture" (Pos 5) means any failure to meet the notice deadline — even by one day — eliminates the entire indemnification obligation regardless of the merits of the underlying claim.

---

### Component 6: Defense Control

**Weight:** 0.06 | **ID:** `defenseControl`

Who controls the defense of indemnified claims.

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Indemnitee controls defense; indemnitor reimburses costs | A Controls, B Pays |
| 1 | Indemnitee controls defense with indemnitor's right to participate | A Controls, B Participates |
| 2 | Indemnitor controls with indemnitee's consent to defense strategy | B Controls + A Consent |
| 3 | Indemnitor controls with indemnitee's right to participate at own expense | B Controls, A Participates (Own Cost) |
| 4 | Indemnitor has sole and absolute control of defense | B Sole Control |

**Key Distinctions:**
- Defense control determines who selects counsel, sets strategy, and makes day-to-day litigation decisions.
- When the indemnitor controls defense (Pos 2-4), there's an inherent conflict: the indemnitor is incentivized to minimize spend, which may not align with the indemnitee's interests in a vigorous defense.
- "Right to participate at own expense" (Pos 3) is often functionally meaningless — the indemnitee can observe but has no influence on strategy.
- "Sole and absolute control" (Pos 4) gives the indemnitor the ability to make strategic decisions that could create estoppel, admit facts, or establish adverse precedent affecting the indemnitee.

---

### Component 7: Settlement Consent

**Weight:** 0.05 | **ID:** `settlementConsent`

Whether the indemnitee must approve settlements.

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Indemnitor shall not settle without indemnitee's prior written consent (not unreasonably withheld) | Consent Required (NTRUW) |
| 1 | Consent required for non-monetary terms; monetary-only settlements permitted without consent if they include full release | Consent for Non-Monetary Only |
| 2 | Indemnitor may settle without consent if settlement includes full release and no admission of liability by indemnitee | Full Release + No Admission |
| 3 | Indemnitor may settle without consent if settlement includes full release (admission permitted) | Full Release (Admission Permitted) |
| 4 | Indemnitor has sole discretion to settle on any terms | Sole Discretion |

**Key Distinctions:**
- Settlement consent is critical because settlements can include non-monetary terms: injunctions (stopping use of software/products), admissions of liability (creating estoppel in other matters), licensing restrictions (limiting future use), covenants not to sue (affecting the indemnitee's portfolio), and publicity requirements.
- "Not to be unreasonably withheld" (Pos 0) is the standard commercial formulation. It prevents the indemnitee from blocking reasonable settlements but preserves their right to object to terms that would harm their business.
- The ability to admit liability on behalf of the indemnitee (Pos 3-4) is particularly dangerous because an admission in one case can create collateral estoppel in related litigation.

---

### Component 8: Limitation and Cap

**Weight:** 0.18 | **ID:** `cap`

Whether the indemnification obligation is subject to financial limits.

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Unlimited; expressly excluded from LOL | Unlimited (LOL Excluded) |
| 1 | Separate super-cap (2-3x general cap) | Super-Cap (2-3x) |
| 2 | Separate cap equal to general LOL | Separate Cap (Equal to LOL) |
| 3 | Subject to general LOL (shared pool) | General LOL (Shared Pool) |
| 4 | Specific sub-cap below general LOL | Sub-Cap (Below LOL) |
| 5 | Declining cap (reduced annually) | Declining Cap |
| 6 | Aggregate cap tied to fees paid + per-incident sub-limit | Fee-Based + Per-Incident |

**Critical Analysis:**
- This is the highest-weighted component because caps are the single largest determinant of actual financial exposure.
- The distinction between a "separate cap" (Pos 2) and "subject to general LOL/shared pool" (Pos 3) is critical but often missed. A separate cap means indemnification has its own dedicated limit that doesn't reduce the cap available for other claims. A shared pool means indemnification and all other liability compete for the same cap — a large indemnification payout consumes capacity that would otherwise be available for other claims.
- Performance obligation vs. damages liability: As noted in the Obligation Type analysis, the "defend" component is a performance obligation. Standard LOL caps that limit "liability" or "damages" may not apply to the cost of performing a defense obligation. An indemnitor that wants to truly cap defense spend needs a separate clause limiting performance obligations.
- Declining caps (Pos 5) are most common in M&A contexts where the risk of latent claims decreases over time. In technology contracts, they're less common but can be appropriate for IP indemnification where the risk of patent claims decreases as the technology becomes established.

---

### Component 9: Directionality

**Weight:** 0.04 | **ID:** `directionality`

Who indemnifies whom.

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Unilateral: B → A only | B → A Only |
| 1 | Mutual, asymmetric favoring A | Mutual (A-Favored) |
| 2 | Mutual and symmetric | Mutual (Symmetric) |
| 3 | Mutual, asymmetric favoring B | Mutual (B-Favored) |
| 4 | Unilateral: A → B only | A → B Only |

---

### Component 10: Survival Period

**Weight:** 0.04 | **ID:** `survival`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Indefinite / perpetual | Perpetual |
| 1 | Applicable statute of limitations + 1-2 years | SOL + Buffer |
| 2 | 5 years after termination | 5 Years |
| 3 | 3 years after termination | 3 Years |
| 4 | 1-2 years after termination | 1-2 Years |
| 5 | 6-12 months or no survival | Minimal / None |

---

### Component 11: Exclusivity of Remedy

**Weight:** 0.06 | **ID:** `exclusivity`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | In addition to all other rights and remedies | Non-Exclusive (Cumulative) |
| 1 | Exclusive for third-party claims; other remedies for direct claims | Split Regime |
| 2 | Exclusive for covered matters | Exclusive (Covered Matters) |
| 3 | Sole and exclusive remedy for all claims under Agreement | Sole Remedy (Everything) |

---

### Component 12: Covered Persons / Protected Parties

**Weight:** 0.03 | **ID:** `coveredPersons`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Indemnitee, affiliates, and their respective officers, directors, employees, agents, successors, assigns, and customers | Broadest (Inc. Customers) |
| 1 | Indemnitee, affiliates, and their respective officers, directors, employees, and agents | Standard Broad |
| 2 | Indemnitee and its officers, directors, and employees | Moderate |
| 3 | Indemnitee only | Narrow |
| 4 | Indemnitee only, in its capacity under the Agreement | Narrowest |

---

### Component 13: Contributory Fault / Comparative Negligence

**Weight:** 0.04 | **ID:** `contributoryFault`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Not reduced by indemnitee fault (except willful misconduct/fraud) | Near-Absolute |
| 1 | Reduced proportionally by indemnitee's degree of fault | Comparative Fault |
| 2 | No indemnification if indemnitee's negligence contributed | Contributory Negligence Bar |
| 3 | No indemnification if indemnitee's acts/omissions contributed in any way, including failure to mitigate | Broadest Fault Defense |

---

### Component 14: Duty to Mitigate

**Weight:** 0.02 | **ID:** `mitigate`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | No express duty; common law applies | Default (Common Law) |
| 1 | Commercially reasonable steps to mitigate | Commercially Reasonable |
| 2 | All reasonable steps; failure reduces indemnification | Reasonable + Reduction |
| 3 | Best efforts to mitigate; indemnitor not liable for avoidable losses | Best Efforts + Exclusion |

---

### Component 15: Insurance Requirements

**Weight:** 0.03 | **ID:** `insurance`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Specified coverages with minimums, additional insured, waiver of subrogation, annual evidence | Full Insurance Backstop |
| 1 | Commercially reasonable insurance, evidence upon request | Industry Standard |
| 2 | Insurance adequate to cover obligations | Adequacy Standard |
| 3 | No insurance requirements | None |
| 4 | Recovery limited to insurance proceeds | Insurance-Only Recovery |

---

### Component 16: Subrogation

**Weight:** 0.02 | **ID:** `subrogation`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | No subrogation; indemnitor waives all subrogation rights | No Subrogation |
| 1 | Subrogation upon full payment of indemnified amounts | Subrogation on Full Payment |
| 2 | Subrogation vests immediately upon commencement | Immediate Subrogation |

---

## 2. IP INDEMNIFICATION DEEP DIVE

IP indemnification is decomposed into 7 independently adjustable sub-components. Together they carry a combined weight of 0.15 in the master slider calculation.

### Sub-Component 4a: IP Rights Covered

**Weight:** 0.035 | **ID:** `ip.rightsCovered`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | All IP worldwide: patents, copyrights, trade secrets, trademarks, moral rights, database rights, mask works, rights of publicity, design rights | All IP Worldwide |
| 1 | All IP in Territory: patents, copyrights, trade secrets, trademarks, moral rights | All IP in Territory |
| 2 | Core IP: patents, copyrights, trade secrets, trademarks | Core Four |
| 3 | Patents, copyrights, trade secrets (no trademarks) | Three (No TM) |
| 4 | Patents and copyrights only | Patents + Copyrights |
| 5 | Patents only | Patents Only |
| 6 | Copyrights only | Copyrights Only |
| 7 | Registered IP only (no trade secrets, no unregistered rights) | Registered Only |

**Detailed Analysis:**

*Patents:* The highest-risk IP category for technology products. Patent claims can surface years after deployment (20-year patent life from filing), can be brought by non-practicing entities (NPEs/"patent trolls") with no business relationship to the parties, and typically result in the highest damages. The median patent infringement award in 2024 was approximately $5.2M. Freedom-to-operate searches can reduce but never eliminate patent risk because: (a) patent applications are published 18 months after filing, meaning pending applications are invisible for up to 18 months, (b) continuation and divisional applications can be filed with new claims targeting existing products, and (c) the volume of patents makes comprehensive clearance impractical for complex products. Some indemnitors seek to limit patent coverage to "issued" patents as of the agreement date, excluding pending applications — this creates a significant coverage gap.

*Copyrights:* Typically more controllable than patents because the indemnitor creates or licenses the copyrighted material. Copyright infringement claims arise from: unauthorized copying of code, documentation, or creative works; use of third-party content without proper licenses; and open-source license violations (which can require disclosure of proprietary source code under copyleft licenses like GPL). Statutory damages for willful copyright infringement can reach $150,000 per work infringed, and actual damages can be far higher for commercial software.

*Trade Secrets:* Uniquely difficult to clear proactively because trade secrets are, by definition, secret. An indemnitor cannot search a registry to determine if its product misappropriates trade secrets. Trade secret claims often arise from: hiring employees from competitors (who bring knowledge of the former employer's trade secrets), reverse engineering (which is permissible in some contexts but not others), and independent development that coincidentally resembles a competitor's secret methods. Damages can be enormous — the DTSA (Defend Trade Secrets Act) allows recovery of actual damages plus unjust enrichment, or a reasonable royalty, plus exemplary damages up to 2x for willful misappropriation.

*Trademarks:* Generally the most manageable IP category because trademark clearance is more systematic (searchable registries, common law usage databases). However, trademark claims can arise from: product naming that conflicts with existing marks, domain names, meta-tags, and keyword advertising, trade dress infringement (product appearance/packaging), and geographic indications. Excluding trademarks from IP indemnification (Pos 3) is common when the indemnitee controls branding decisions and the indemnitor merely provides a white-label product.

*Moral Rights:* Cannot be waived in many civil law jurisdictions (France, Germany, Japan, etc.). Include the right of attribution (to be identified as the author), the right of integrity (to object to distortion or modification), and the right of disclosure (to control first publication). These are particularly relevant for: creative works (software UI design, content, audiovisual materials), products distributed in civil law jurisdictions, and works where the original author (often an employee or contractor of the indemnitor) retains moral rights that the indemnitor cannot contractually extinguish. Indemnifying against moral rights claims in civil law jurisdictions creates exposure that may be difficult to manage through standard IP clearance practices.

*Database Rights:* EU-specific right protecting substantial investment in obtaining, verifying, or presenting database contents (Directive 96/9/EC). Relevant for products that compile, scrape, or derive value from third-party data compilations. Duration: 15 years from completion, renewable upon substantial new investment.

*Mask Works / Semiconductor Topographies:* Protection for semiconductor chip layouts under the Semiconductor Chip Protection Act (US) and EU Directive 87/54/EEC. Relevant for hardware products. Duration: 10 years from registration or first commercial exploitation.

*Design Rights:* Protect the visual appearance of a product. Registered and unregistered variants exist in many jurisdictions. Relevant for hardware products, packaging, and UI design.

---

### Sub-Component 4b: Infringement Standard

**Weight:** 0.02 | **ID:** `ip.infringementStandard`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Infringement, misappropriation, or violation of any IP right, under any theory | All Theories |
| 1 | Direct or indirect infringement, or misappropriation | Direct + Indirect + Misappropriation |
| 2 | Direct infringement or misappropriation | Direct + Misappropriation |
| 3 | Direct infringement only | Direct Only |
| 4 | Infringement as adjudicated by a court of competent jurisdiction | Adjudicated Only |

**Key Distinctions:**
- "Infringement" covers patents, copyrights, and trademarks. "Misappropriation" covers trade secrets. Using both terms ensures coverage across all IP types.
- "Violation" is the broadest catchall — covers any wrongful use of IP, including theories that don't neatly fit "infringement" or "misappropriation."
- "Indirect infringement" (Pos 1) includes: contributory infringement (knowingly providing a material component of infringement), induced infringement (actively encouraging others to infringe), and vicarious infringement (having the right and ability to supervise and a direct financial interest). Excluding indirect theories (Pos 2-3) creates a significant gap for patent risk — many patent claims against technology companies are based on inducement or contributory theories.
- "Adjudicated only" (Pos 4) means no coverage for settlements or pre-judgment claims. Since the vast majority of IP disputes settle before trial, this position provides functionally minimal protection.

---

### Sub-Component 4c: Geographic Scope

**Weight:** 0.015 | **ID:** `ip.geoScope`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Worldwide, any jurisdiction | Worldwide |
| 1 | Any PCT/WTO member country | PCT/WTO Members |
| 2 | Specified territory (e.g., US, EU, and any country where product is deployed) | Territory + Deployment |
| 3 | United States only | US Only |
| 4 | Country of indemnitor's incorporation only | Indemnitor's Country Only |

**Key Distinctions:**
- IP rights are territorial — a US patent only protects in the US. This means IP infringement risk exists independently in every jurisdiction where the product is sold, used, or distributed.
- Worldwide coverage (Pos 0) is the broadest but creates exposure in jurisdictions where IP enforcement is unpredictable or where the indemnitor has no presence.
- PCT/WTO coverage (Pos 1) is functionally near-worldwide but excludes non-member states and provides a recognized reference framework.
- US-only (Pos 3) is common in SaaS contracts where the product is deployed from US servers, but creates gaps if the product is used by the customer's employees or customers in other jurisdictions.
- Patent trolls disproportionately file in the US. Approximately 85% of patent infringement lawsuits worldwide are filed in US courts.

---

### Sub-Component 4d: IP Exclusions / Carve-outs

**Weight:** 0.025 | **ID:** `ip.exclusions`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | No exclusions | None |
| 1 | Modifications by indemnitee | Modifications Only |
| 2 | Modifications + combination with non-indemnitor materials | Modifications + Combinations |
| 3 | Modifications + combinations + use outside documentation/specifications | Standard Three |
| 4 | Standard three + continued use after notice and non-infringing alternative | Standard + Continued Use |
| 5 | Standard four + open-source components + industry-standard implementations | Standard + OSS + Standards |
| 6 | Standard five + indemnitee's specifications caused the infringement + patents not issued as of agreement date | Comprehensive Exclusions |

**Detailed Exclusion Analysis:**

*Modifications by indemnitee (all positions ≥ 1):* If the indemnitee modifies the deliverable and the modification creates the infringement, the indemnitor should not bear the risk of the indemnitee's own choices. The key drafting issue is the standard: "to the extent the infringement would not have occurred but for the modification" vs. "arising from" the modification. The "but for" standard is more protective of the indemnitee because it requires the modification to be the proximate cause.

*Combination with non-indemnitor materials (positions ≥ 2):* The "combination" exclusion is the most heavily negotiated IP exclusion. In practice, almost all technology products are used in combination with other technology. A broad combination exclusion can effectively nullify the IP indemnification because most patent claims involve the combination of elements. The indemnitee's counter-argument: if the indemnitor knows or should know the product will be used in particular combinations (e.g., standard operating systems, common databases, typical infrastructure), those foreseeable combinations should not be excluded. Some contracts include a "foreseeable combination" exception to the combination exclusion.

*Use outside documentation/specifications (positions ≥ 3):* If the product is used in a manner not contemplated or documented, the indemnitor has not had the opportunity to assess IP risk for that use case.

*Continued use after notice + non-infringing alternative (positions ≥ 4):* This is a "cure" mechanism. If the indemnitor provides a non-infringing alternative and the indemnitee continues using the original infringing version, the ongoing infringement is the indemnitee's choice. The key drafting issue: the non-infringing alternative must be "functionally equivalent" or "substantially similar" — otherwise the indemnitor could provide a degraded replacement and shift all infringement risk to the indemnitee.

*Open-source components (positions ≥ 5):* Open-source software is included in virtually all modern software products. The indemnitor may have limited visibility into the IP clearance status of open-source components. However, the indemnitee counter-argument is that the indemnitor chose to include open-source components and should bear the IP risk of that choice. Many contracts handle this through separate open-source compliance representations rather than carving it out of the IP indemnification.

*Indemnitee's specifications (positions ≥ 6):* If the indemnitee provides detailed specifications and the indemnitor follows them, and the specifications themselves cause the infringement (e.g., the specifications require implementing a patented algorithm), the indemnitee should bear that risk.

*Patents not issued as of agreement date (position 6):* Limits patent coverage to known patents, excluding pending applications that may issue during the contract term. This creates a significant gap because: patent applications are pending for an average of 22 months before issuance, continuation applications can be filed with claims targeting the indemnitor's specific product, and NPEs frequently acquire patents that were pending during the contract term.

---

### Sub-Component 4e: IP Remediation Rights

**Weight:** 0.02 | **ID:** `ip.remediation`

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Must procure right to continued use OR modify for non-infringement maintaining material functionality; indemnify during remediation | Procure/Modify (Must Maintain Function) |
| 1 | Option to: (a) procure license, (b) modify for non-infringement, or (c) replace with functionally equivalent alternative | Three Options (Procure/Modify/Replace) |
| 2 | Option to: (a) procure, (b) modify/replace, or (c) terminate affected component and refund pro-rata fees | Three Options + Terminate/Refund |
| 3 | May modify, replace, or terminate with refund of prepaid unused fees | Modify/Replace/Terminate |
| 4 | May modify, replace, or terminate with refund of fees for infringing period only, depreciated over contract term | Depreciated Refund |
| 5 | No remediation obligations specified | None |

**Key Distinctions:**
- The most critical issue is whether the indemnitor has a "termination escape valve" (Pos 2-4). Without one, the indemnitor must resolve the infringement — it cannot simply walk away. With one, the indemnitor can terminate the infringing product and refund some portion of fees, leaving the indemnitee without the product and potentially with significant transition costs.
- "Functionally equivalent" vs. "substantially similar" vs. "materially comparable" — the standard for replacement quality matters enormously. A vague standard like "reasonably comparable" gives the indemnitor latitude to provide a degraded replacement.
- The refund calculation method (Pos 3 vs. 4) can be the difference between meaningful compensation and a token refund. Straight-line depreciation over a 3-5 year term means the refund decreases annually, even if the product is still in active use and the indemnitee paid full price.
- "No remediation" (Pos 5) means the only resolution pathway is litigation defense and payment of damages — no mechanism to address the root cause of the infringement.

---

### Sub-Component 4f: IP-Specific Damages

**Weight:** 0.015 | **ID:** `ip.damages`

Separate from the general scope of losses (Component 3), because IP indemnification often has its own damages framework.

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | All IP-related damages including treble damages, lost profits, reasonable royalties, attorneys' fees, and injunction-related transition costs | All IP Damages |
| 1 | All direct damages + reasonable royalties + attorneys' fees | Direct + Royalties + Legal |
| 2 | Direct damages + attorneys' fees (no reasonable royalties or enhanced damages) | Direct + Legal |
| 3 | Direct damages only (no enhanced damages, no attorneys' fees) | Direct IP Damages Only |
| 4 | Limited to fees paid under the agreement | Fee-Limited |

**Key Distinctions:**
- *Treble/enhanced damages:* Available for willful patent infringement (35 U.S.C. § 284) and willful trade secret misappropriation (DTSA). Can triple the compensatory damage award. Important to specify whether enhanced damages are covered because they represent the court's punitive response to egregious behavior — not a compensable loss in the traditional sense.
- *Reasonable royalties:* The minimum floor for patent damages — the amount the infringer would have paid for a license. Even when actual damages are difficult to prove, a reasonable royalty is almost always available. A reasonable royalty is typically calculated as a percentage of the infringing product's revenue.
- *Injunction-related transition costs:* If an injunction is entered, the indemnitee may need to transition to an alternative solution. These transition costs (migration, retraining, parallel operations, data conversion) can be massive and are not always covered under standard "damages" language. Explicitly including injunction-related transition costs is increasingly important as courts become more willing to grant injunctions in patent cases following the eBay v. MercExchange framework.
- *Ongoing royalties:* If the court orders ongoing royalty payments (a "compulsory license") instead of an injunction, the indemnification should specify whether ongoing royalties are covered. These can continue for the remaining life of the patent.

---

### Sub-Component 4g: Open Source Compliance

**Weight:** 0.015 | **ID:** `ip.openSource`

How the indemnification addresses open-source software IP risk specifically.

| Pos | Label | Short Label |
|-----|-------|-------------|
| 0 | Full indemnification for OSS IP claims + compliance with OSS license terms (copyleft, attribution, etc.) | Full OSS Coverage |
| 1 | Indemnification for OSS IP claims but not OSS license compliance | IP Claims Only |
| 2 | OSS claims covered only for OSS selected by indemnitor (not indemnitee) | Indemnitor-Selected OSS Only |
| 3 | OSS explicitly excluded from IP indemnification | OSS Excluded |
| 4 | No mention of OSS | Silent |

**Key Distinctions:**
- Open-source license compliance is distinct from IP infringement. A product may not infringe any patent or copyright, but if it incorporates GPL-licensed code and distributes binaries without making source code available, it violates the GPL license. GPL violations can result in: injunction (must stop distributing the product), forced disclosure of proprietary source code, and damages for copyright infringement (because the GPL license terminates upon violation, making the use unauthorized).
- The risk profile of OSS varies enormously by license type. Permissive licenses (MIT, BSD, Apache 2.0) impose minimal obligations. Copyleft licenses (GPL, LGPL, AGPL) can require disclosure of proprietary source code. The AGPL extends copyleft to server-side use (SaaS) — a product served over a network must make source code available to users.
- "Silent" (Pos 4) creates ambiguity. If the general IP indemnification covers "copyrights" and the product includes OSS, a copyright claim based on GPL violation would arguably fall within the general IP indemnification — but the indemnitor may not have intended or priced for that risk.

---

## 3. CROSS-COMPONENT INTERACTION MATRIX (18 Interactions)

Each interaction is assigned a unique ID, a severity level, the components involved, trigger conditions, and explanation.

### Interaction 1: Liability Cap Bypass
- **ID:** `int_cap_bypass`
- **Severity:** 🔴 RED
- **Components:** triggers + cap
- **Trigger:** triggers.position ≤ 2 AND cap.position = 0
- **Explanation:** Breach-based indemnification triggers combined with uncapped indemnification (expressly excluded from LOL) create an end-run around the agreement's liability cap. When Party B breaches the contract, Party A can claim indemnification for all breach-related damages — including damages that would otherwise be capped under the general liability framework. This is the single most litigated interaction in commercial indemnification.

### Interaction 2: Consequential Damages Pathway
- **ID:** `int_consequential_pathway`
- **Severity:** 🔴 RED
- **Components:** scope + cap
- **Trigger:** scope.position = 0 AND cap.position ≤ 1
- **Explanation:** If the indemnification scope includes consequential damages and the indemnification is excluded from (or subject to a higher limit than) the LOL, the indemnification becomes the sole or primary pathway to consequential damage recovery. Since consequential damages are typically excluded from the general LOL, this dramatically increases the strategic value of the indemnification provision — every loss is incentivized to be characterized as falling within an indemnification trigger.

### Interaction 3: Remedy Gap
- **ID:** `int_remedy_gap`
- **Severity:** 🟡 YELLOW
- **Components:** exclusivity + triggers
- **Trigger:** exclusivity.position ≥ 2 AND triggers.position ≥ 3
- **Explanation:** When indemnification is the exclusive remedy and the triggers are narrow (fault-based only), claims that don't meet the fault threshold have no contractual remedy. For example, if the trigger requires "willful misconduct" and the indemnification is the sole remedy, a negligent breach that causes significant harm would have no available remedy.

### Interaction 4: Uncapped Defense Costs
- **ID:** `int_uncapped_defense`
- **Severity:** 🟡 YELLOW
- **Components:** obligation + cap
- **Trigger:** obligation.position = 0 AND cap.position = 0
- **Explanation:** The duty to defend is a performance obligation that requires paying defense costs as incurred. Standard LOL caps limit "liability for damages" — not performance obligations. Without a specific performance obligation cap, the indemnitor may be required to spend unlimited amounts on defense costs even in a contract with an express liability cap. Patent litigation defense through trial averages $2-5M (AIPLA Economic Survey).

### Interaction 5: Permanent Open-Ended Exposure
- **ID:** `int_permanent_exposure`
- **Severity:** 🟡 YELLOW
- **Components:** survival + cap
- **Trigger:** survival.position = 0 AND cap.position ≤ 1
- **Explanation:** Indefinite survival combined with uncapped or high-cap indemnification creates a permanent contingent liability. From an accounting perspective, this exposure can never be fully reserved against. From an insurance perspective, obtaining tail coverage for indefinite obligations is expensive or unavailable. From an M&A perspective, open-ended indemnification obligations are a significant risk factor in due diligence.

### Interaction 6: Procedural Trap
- **ID:** `int_procedural_trap`
- **Severity:** 🟡 YELLOW
- **Components:** notice + obligation
- **Trigger:** notice.position ≥ 4 AND obligation.position ≤ 1
- **Explanation:** A strong indemnification obligation (defend + indemnify + hold harmless) is functionally weakened by strict notice requirements that result in complete forfeiture. The indemnification looks robust on paper but a single missed deadline — even by one day — eliminates all rights regardless of the merits. The practical value of the indemnification is only as good as the indemnitee's internal processes for routing and responding to claims within the notice period.

### Interaction 7: Claim Characterization Incentive
- **ID:** `int_characterization_incentive`
- **Severity:** 🟡 YELLOW
- **Components:** exclusivity + cap
- **Trigger:** exclusivity.position ≥ 2 AND cap.position = 0
- **Explanation:** When indemnification is the exclusive remedy and is uncapped while general contract liability is capped, Party A is strongly incentivized to characterize every claim as falling within an indemnification trigger to access the unlimited recovery pathway. This creates interpretive disputes about whether a given loss is "covered" by the indemnification.

### Interaction 8: IP Litigation Lock-in
- **ID:** `int_ip_litigation_lockin`
- **Severity:** 🟡 YELLOW
- **Components:** ip.rightsCovered + ip.remediation
- **Trigger:** ip.rightsCovered.position ≤ 2 AND ip.remediation.position = 5
- **Explanation:** Broad IP indemnification without remediation rights (modify, replace, procure license) creates a pure litigation/payment mechanism. There is no contractual path to resolve the underlying infringement — the only exit is a judgment, settlement, or the claimant's voluntary withdrawal. This can lead to protracted and expensive litigation with no mechanism for practical resolution.

### Interaction 9: OSS Copyleft Bomb
- **ID:** `int_oss_copyleft`
- **Severity:** 🔴 RED
- **Components:** ip.openSource + ip.rightsCovered
- **Trigger:** ip.openSource.position ≥ 3 AND ip.rightsCovered.position ≤ 2
- **Explanation:** Excluding open-source from IP indemnification while maintaining broad copyright coverage creates a coverage gap for the most commercially significant open-source risk: copyleft license violations. If the product includes GPL-licensed code and the GPL is violated, the resulting copyright infringement claim falls within "copyright infringement" (covered) but is carved out by the OSS exclusion. This creates an interpretive dispute about which provision controls.

### Interaction 10: Settlement + Estoppel Risk
- **ID:** `int_settlement_estoppel`
- **Severity:** 🟡 YELLOW
- **Components:** settlementConsent + defenseControl
- **Trigger:** settlementConsent.position ≥ 3 AND defenseControl.position ≥ 3
- **Explanation:** When the indemnitor has sole defense control AND sole settlement discretion (including the ability to admit liability), the indemnitee has no ability to prevent admissions that create collateral estoppel in related litigation. The indemnitor could settle one claim by admitting facts that prejudice the indemnitee in other, unrelated matters.

### Interaction 11: Insurance Gap
- **ID:** `int_insurance_gap`
- **Severity:** 🟡 YELLOW
- **Components:** insurance + cap
- **Trigger:** insurance.position ≥ 3 AND cap.position ≥ 4
- **Explanation:** No insurance backstop combined with a low indemnification cap means the indemnification is only as good as Party B's balance sheet and willingness to pay. If Party B becomes insolvent or disputes the claim, Party A's recovery may be zero.

### Interaction 12: Direct Claim Gap
- **ID:** `int_direct_claim_gap`
- **Severity:** 🟡 YELLOW
- **Components:** triggers + exclusivity
- **Trigger:** triggers.position ≥ 3 (third-party claims only) AND exclusivity.position ≥ 2
- **Explanation:** If the indemnification triggers are limited to third-party claims AND indemnification is the exclusive remedy for covered matters, direct claims between the parties (breach of contract, breach of warranty) may fall into a remedy gap. The indemnification doesn't cover direct claims (triggers don't include them), but the exclusivity provision may prevent pursuing other remedies for matters "relating to" the covered subject matter.

### Interaction 13: Broad Exclusions + Foreseeable Use
- **ID:** `int_broad_exclusions`
- **Severity:** 🟡 YELLOW
- **Components:** ip.exclusions + ip.rightsCovered
- **Trigger:** ip.exclusions.position ≥ 4 AND ip.rightsCovered.position ≤ 2
- **Explanation:** Comprehensive IP exclusions combined with broad IP rights coverage can create a situation where the indemnification appears robust (all IP rights covered) but is functionally narrow (most real-world claims fall within an exclusion). The combination exclusion is particularly problematic because most technology products are used in combination with other technology — a broad combination exclusion can effectively nullify the IP indemnification for patent claims.

### Interaction 14: Enhanced Damages Exposure
- **ID:** `int_enhanced_damages`
- **Severity:** 🟡 YELLOW
- **Components:** ip.damages + cap
- **Trigger:** ip.damages.position = 0 AND cap.position = 0
- **Explanation:** Full IP damages (including treble damages for willful infringement) combined with uncapped indemnification creates the maximum possible IP exposure. A single adverse patent verdict with willful infringement finding could result in trebled damages that far exceed the contract value.

### Interaction 15: Contributory Fault + IP Risk
- **ID:** `int_contrib_fault_ip`
- **Severity:** 🟡 YELLOW
- **Components:** contributoryFault + ip.rightsCovered
- **Trigger:** contributoryFault.position ≥ 2 AND ip.rightsCovered.position ≤ 2
- **Explanation:** If the indemnification is barred by any contributory fault of the indemnitee, and IP indemnification is broad, the indemnitor can argue that the indemnitee's own use of the product (which is the very activity the IP indemnification is designed to protect) constitutes "contributing" to the infringement claim. This creates a circular argument that can undermine the IP indemnification entirely.

### Interaction 16: Survival + IP Patent Risk
- **ID:** `int_survival_patent`
- **Severity:** 🟡 YELLOW
- **Components:** survival + ip.rightsCovered
- **Trigger:** survival.position ≥ 3 AND ip.rightsCovered.position ≤ 3 (includes patents)
- **Explanation:** Short survival combined with patent coverage creates a significant gap. Patent claims routinely surface 3-5+ years after product deployment due to: the 6-year damages lookback period, the lag between patent filing and issuance (often 22+ months), the time required for NPEs to identify and assert patents, and the availability of continuation applications that can target products years after the original patent filing. A 1-2 year survival period may expire before the most likely patent claims are even filed.

### Interaction 17: Declining Cap + Breach Trigger = Incentive Misalignment
- **ID:** `int_declining_cap`
- **Severity:** 🟡 YELLOW
- **Components:** cap + triggers
- **Trigger:** cap.position = 5 AND triggers.position ≤ 2
- **Explanation:** A declining cap combined with breach-based triggers creates a perverse incentive: as the cap decreases over time, the indemnitor's cost of breaching decreases. This is the opposite of what the parties typically intend — the indemnitor should have consistent incentive to perform throughout the contract term, not decreasing incentive as the cap erodes.

### Interaction 18: Performance Obligation vs. Damages Distinction
- **ID:** `int_performance_obligation`
- **Severity:** 🔴 RED
- **Components:** obligation + cap + defenseControl
- **Trigger:** obligation.position = 0 AND cap.position ≥ 3 AND defenseControl.position ≤ 2
- **Explanation:** When the indemnitor has a duty to defend (a performance obligation) and the contract includes a liability cap, the indemnitor's defense spending may not count toward the cap because it's performance, not damages. The indemnitor could spend 5x the cap on defense costs and then face additional liability up to the cap if it breaches any other obligation. This "double exposure" is often unintended and should be addressed with an explicit performance obligation cap.

---

## 4. LIMITATION OF LIABILITY INTEGRATION FRAMEWORK

The indemnification provision does not exist in isolation. Its practical effect depends heavily on how it interacts with the agreement's Limitation of Liability (LOL) clause. The following framework maps the key LOL dimensions that affect indemnification:

### LOL Dimension 1: Cap Applicability
- Is indemnification included in the general liability cap?
- Is indemnification subject to a separate, higher cap (super-cap)?
- Is indemnification expressly excluded from the cap?
- Is there a separate performance obligation cap for defense costs?

### LOL Dimension 2: Consequential Damages Waiver Applicability
- Is indemnification included in the consequential damages waiver?
- Is indemnification excluded from the consequential damages waiver?
- Are third-party damages (consequential from the third party's perspective but direct from the indemnitee's perspective) included or excluded from the waiver?

### LOL Dimension 3: Common LOL Carve-outs
The following are commonly carved out from LOL provisions (meaning they have unlimited or higher-than-general-cap liability). The presence of these carve-outs affects the relative importance of the indemnification provision:
- IP indemnification obligations
- Breach of confidentiality
- Willful misconduct or fraud
- Breach of data protection obligations
- Violation of law
- Payment obligations
- Indemnification for bodily injury or property damage

### LOL Dimension 4: Mutual vs. Asymmetric LOL
- Is the LOL mutual (same cap for both parties)?
- Is the LOL asymmetric (different caps for different parties)?
- Do different obligation categories have different caps?

---

## 5. ANTI-INDEMNITY STATUTE REFERENCE

### Overview
45 of 50 US states have enacted anti-indemnity statutes that restrict, modify, or prohibit certain indemnification provisions. These statutes primarily apply to construction contracts but some states extend them to other contract types.

### Three Categories of Anti-Indemnity Statutes
1. **Broad Form Prohibition (most restrictive):** Prohibits requiring indemnification for the indemnitee's sole negligence AND any concurrent negligence. States: CA (construction), CO, CT, GA, IL, IN, KY, MD, MI, MN, MO, MS, NE, NJ, NM, NY, NC, OH, OK, OR, PA, RI, SC, SD, TN, UT, VA, WA, WV, WI
2. **Intermediate Form Prohibition:** Prohibits indemnification for the indemnitee's sole negligence only. Permits proportional indemnification where both parties are at fault. States: AK, AR, AZ, FL, HI, IA, KS, LA, MT, NH, TX
3. **No Anti-Indemnity Statute:** AL, DE, ME, ND, VT, and a few others

### Key Considerations for the Application
- Most anti-indemnity statutes apply only to construction contracts. The tool should include a "contract type" selector (commercial/SaaS, construction, services, licensing, M&A) that triggers anti-indemnity warnings when relevant.
- The tool should flag when a selected combination may be unenforceable in certain jurisdictions.
- The tool should NOT provide legal advice on enforceability — only flag potential issues and recommend review by counsel licensed in the relevant jurisdiction.

---

## 6. MASTER SLIDER ALGORITHM

### Weight Table (Complete)

| Component | ID | Weight |
|-----------|-----|--------|
| Obligation Type | obligation | 0.08 |
| Trigger Events | triggers | 0.13 |
| Scope of Losses | scope | 0.13 |
| IP Indemnification (aggregate) | ip.* | 0.15 |
| → IP Rights Covered | ip.rightsCovered | 0.035 |
| → Infringement Standard | ip.infringementStandard | 0.020 |
| → Geographic Scope | ip.geoScope | 0.015 |
| → IP Exclusions | ip.exclusions | 0.025 |
| → IP Remediation | ip.remediation | 0.020 |
| → IP-Specific Damages | ip.damages | 0.015 |
| → Open Source Compliance | ip.openSource | 0.015 |
| Notice Requirements | notice | 0.06 |
| Defense Control | defenseControl | 0.06 |
| Settlement Consent | settlementConsent | 0.05 |
| Limitation & Cap | cap | 0.18 |
| Directionality | directionality | 0.04 |
| Survival Period | survival | 0.04 |
| Exclusivity of Remedy | exclusivity | 0.06 |
| Covered Persons | coveredPersons | 0.03 |
| Contributory Fault | contributoryFault | 0.04 |
| Duty to Mitigate | mitigate | 0.02 |
| Insurance Requirements | insurance | 0.03 |
| Subrogation | subrogation | 0.02 |
| **TOTAL** | | **1.00** |

### Calculation

```
masterPosition = Σ (normalizedPosition_i × weight_i)

where normalizedPosition_i = position_i / maxPosition_i × 100

0 = Fully Party A favorable
100 = Fully Party B favorable
```

### Bidirectional Adjustment

When the master slider is moved directly by the user:
1. Calculate target aggregate position
2. Compute the delta from current aggregate position
3. For each sub-slider, compute available movement in the direction of the delta
4. Distribute the delta across sub-sliders proportionally to their weights
5. Clamp each sub-slider to its valid range
6. Recalculate the master position from the clamped values

---

## 7. CLAUSE ASSEMBLY ENGINE SPECIFICATION

### Architecture

The clause assembly engine should NOT use simple template concatenation. Instead, it should use a structured approach with LLM smoothing:

**Phase 1: Fragment Assembly**
1. For each component, retrieve the clause fragment corresponding to the current position
2. Organize fragments into the clause structure (see below)
3. Resolve cross-references (section numbers, defined terms)

**Phase 2: LLM Smoothing**
1. Pass the assembled fragments + structural template to an LLM with the prompt: "Assemble these clause fragments into a single, professionally drafted indemnification provision. Maintain the exact legal substance of each fragment. Do not add, remove, or modify any substantive legal terms. Ensure grammatical flow, proper conjunctions, consistent defined terms, and professional legal drafting style. Use gender-neutral language throughout."
2. The LLM output should be diffed against the fragments to verify no substantive changes were made.

**Phase 3: Validation**
1. Verify all fragments are present in the output
2. Verify no new substantive terms were introduced
3. Flag any potential inconsistencies (e.g., the scope includes "consequential damages" but the defined term "Losses" was not updated)

### Clause Structure Template

```
SECTION [X]. INDEMNIFICATION

[X.1] General Indemnification Obligation.
  [Directionality wrapper]
  [Party B] [obligation type] [Party A] [covered persons]
  from and against [scope of covered losses] (collectively, "Losses")
  [trigger nexus language] [trigger events].

[X.2] Intellectual Property Indemnification.
  Without limiting the foregoing, [Party B] [obligation type] [covered persons]
  from and against any Losses arising out of any claim or proceeding that
  [geographic scope] the [IP deliverable description]
  constitutes [infringement standard] of any [IP rights covered].
  
  [X.2.1] IP Exclusions.
  The obligations under this Section [X.2] shall not apply to the extent
  that the alleged [infringement/misappropriation] arises from [exclusions].
  
  [X.2.2] IP Remediation.
  In the event [deliverable] is, or in [Party B]'s reasonable opinion
  is likely to become, the subject of a claim under Section [X.2],
  [Party B] shall [remediation options].
  
  [X.2.3] Open Source.
  [OSS provision, if applicable]

[X.3] Notice and Procedure.
  [X.3.1] Notice.
  [Notice requirements]
  
  [X.3.2] Defense Control.
  [Defense control provisions]
  
  [X.3.3] Settlement.
  [Settlement consent provisions]
  
  [X.3.4] Cooperation.
  The Indemnified Party shall cooperate [cooperation standard]
  with the Indemnifying Party in the defense of any claim.

[X.4] Limitations.
  [X.4.1] Cap.
  [Cap/limitation provisions]
  
  [X.4.2] Survival.
  [Survival provisions]
  
  [X.4.3] Exclusivity.
  [Exclusivity provisions]

[X.5] Additional Provisions.
  [X.5.1] [Contributory fault]
  [X.5.2] [Mitigation obligations]
  [X.5.3] [Insurance requirements]
  [X.5.4] [Subrogation]

[X.6] Definitions.
  [Defined terms used in the provision]
```

---

## 8. DATA MODEL SCHEMA

### Component Schema

```json
{
  "id": "string",
  "name": "string",
  "weight": "number (0-1)",
  "description": "string",
  "category": "core | ip | procedure | limitation | supporting",
  "parentId": "string | null (for sub-components)",
  "positions": [
    {
      "index": "number",
      "label": "string",
      "shortLabel": "string (≤40 chars)",
      "clauseFragment": "string",
      "partyAImpact": "string",
      "partyBImpact": "string",
      "escapeHatchRisk": "green | yellow | red",
      "escapeHatchNote": "string",
      "jurisdictionalNotes": "string | null",
      "interactions": ["interaction_id_1", "interaction_id_2"]
    }
  ]
}
```

### Interaction Schema

```json
{
  "id": "string",
  "title": "string",
  "severity": "green | yellow | red",
  "components": ["component_id_1", "component_id_2"],
  "triggerCondition": {
    "type": "AND | OR",
    "conditions": [
      {
        "componentId": "string",
        "operator": "≤ | ≥ | = | !=",
        "value": "number"
      }
    ]
  },
  "explanation": "string",
  "recommendation": "string"
}
```

### Generated Clause Schema

```json
{
  "sections": [
    {
      "id": "string",
      "title": "string",
      "subsections": [
        {
          "id": "string",
          "title": "string",
          "text": "string",
          "sourceComponents": ["component_id_1"],
          "sourcePositions": {"component_id": "position_index"}
        }
      ]
    }
  ],
  "definedTerms": [
    {
      "term": "string",
      "definition": "string"
    }
  ],
  "activeInteractions": ["interaction_id_1"],
  "assembledText": "string",
  "smoothedText": "string"
}
```
