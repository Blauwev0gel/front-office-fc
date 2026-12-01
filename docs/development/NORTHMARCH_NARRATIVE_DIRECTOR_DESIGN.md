# NORTHMARCH — Living Narrative Engine
**Design proposal and cross-branch review brief | 1 December 2026 | Status: concept approved for review, not implementation**

## 1. Review baselines
Compare both builds independently; neither should be presumed the superior implementation in every area.
- Current ChatGPT UX playable URL: https://blauwev0gel.github.io/front-office-fc/chatgpt/
- Current UX source: [main/playtest/chatgpt.html](https://github.com/Blauwev0gel/front-office-fc/blob/main/playtest/chatgpt.html). Verified source blob: `12026581fc554627bf92760d89f4fd635e0997e3`; gameplay commit [98a9037](https://github.com/Blauwev0gel/front-office-fc/commit/98a9037df23ea8a1c5e1b420d6852ab43d2acde4). Latest economic test notes: [UX06 development log](UX06_SITUATION_INBOX_PURSUIT_INTRIGUE.md).
- Claude source: [claude/loving-goodall-uv00vn/index.html](https://github.com/Blauwev0gel/front-office-fc/blob/claude/loving-goodall-uv00vn/index.html). Verified branch head [ba3580a](https://github.com/Blauwev0gel/front-office-fc/commit/ba3580abc6d63c69a5d136741e210e8e66495d5b), source blob `c4080f7782fb0fd2dba27da4c884b26ccb71196e`.
- [Compare branches](https://github.com/Blauwev0gel/front-office-fc/compare/claude/loving-goodall-uv00vn...main): at inspection, main was 131 commits ahead and 2 behind the Claude branch. Divergence is real; do not blindly merge.
- GitHub source verified. Actual GitHub Pages deployment/browser parity not independently verified in this review. Claude artifact previously used for playtesting is not assumed current.

## 2. Player fantasy and design objective
Northmarch is a football-chairman and dynastic institution simulator, not a team-selection game. Football Manager is a reference for grounded, actionable football information; Crusader Kings III for character agency, competing ambitions, schemes, meaningful relationships and emergent consequences. Football Chairman Pro 2 and Hometown FC remain references for accessible chairman progression. Preserve the existing mobile-first retro aesthetic, departmental tiles, weekly Continue and newspaper experience. The design goal is emotional investment in a club built over generations.

The inbox is where the world becomes playable. A player should care about what happens, not mechanically clear a queue. More event text alone will not solve repetition. Not all weeks need drama, and not all messages should require a decision. Real sporting, commercial, political and personal developments should coexist with positive milestones, ordinary football information and silence.

## 3. Observed shortcomings in the current UX build
| Existing mechanism | Problem to solve |
|---|---|
| queueEvent / resolveMsg / inboxExpire | Discrete template messages, default choices on expiry; errors in effects can be swallowed as lapsed matters. |
| situationSignals / situationTick | Evidence-based triggers and persistence already exist; a persistent issue can cycle from report to decision to review and back to report with limited material change. |
| situationChoiceSet / EV.situationDecision | Several distinct conflicts use the same back-A/back-B/joint/leave decisions. |
| governance relations / commitments | Valuable authoritative state, but reviews and promises need richer consequences and narrative callbacks. |
| initiativeOptions / initiativeTick / initiativeCheckpoint | Dynamic opportunities exist but investigation/negotiation/secure agreement remains a fairly uniform progression. |
| intrigueTick / schemes | Autonomous staff, board and family politics already exist, but their discovery and demands are weakly connected to other story delivery. |
| deskInbox / showInbox / newspaper | Existing information architecture is the presentation surface; avoid creating a parallel mailbox or new dashboard. |
| Legacy random events | Repeat topics and financially dominant choices can drown out character and club stories. |

Inspect Claude's equivalents before making implementation recommendations. These observations are about the current UX build, not claims about the Claude branch.

## 4. Architecture: Narrative Director
```mermaid
flowchart TD
 F[Football] --> S[Authoritative club state]
 E[Economy] --> S
 D[Departments] --> S
 P[Dynasty and politics] --> S
 S --> N[Narrative Director]
 N --> I[Existing inbox]
 N --> A[Existing Pursue / personal agenda]
 N --> W[Weekly newspaper]
 I --> X[Existing commands and decisions]
 A --> X
 X --> S
```
Do not build a parallel simulation. The existing systems own finances, contracts, relationships, sporting outcomes, authority, votes and commitments. Narrative Director is a thin orchestration and presentation layer that observes facts, ranks developments, associates them with persistent stories, and delivers them through existing surfaces. Decisions must call real game actions with live validation. No phantom contracts, fictitious agent meetings or invented facts stated as truth. A rumor is explicitly unverified; a generated future storyline beat must be grounded in conditions or an actual simulated action.

### Six pillars
1. Character-driven gameplay: ambitions, traits, trust, tenure, commitments, incentives and relationships determine actions, not only prose.
2. Emergent storylines: decisions and autonomous reactions create different future developments.
3. Conflicting interests: legitimate trade-offs, no universally correct option.
4. Institutional memory: recall specific past decisions, promises, successes, betrayals and relationships, across generations where relevant.
5. Imperfect information: attributed claims, rumors, confidence and opportunities to investigate. Never present hidden or nonexistent facts as confirmed.
6. Consequences over time: immediate, delayed and persistent effects; closure, interruption, reconciliation, failure or recurrence.

### Proposed implementation contract (validate against both branches)
Use existing situation, intrigue, agenda and commitment identifiers as references. Store bounded narrative metadata, not duplicate character or financial state:
- story identity, domain, actor IDs and roles, source fact references, phase, last material evidence, timestamps, stakes, previous decision references, linked story/commitment/initiative IDs, resolution status.
- candidate beat: trigger conditions, preconditions, evidence snapshot, source and visibility, semantic fingerprint, relevance score, cooldown, expiry, permitted actions and potential successor conditions.
- a decision must revalidate live participants, authority and preconditions. A person leaving or a resolved circumstance can invalidate a beat; offer honest closure rather than pretending a decision still applies.
- separate mandatory decisions, meaningful developments, ordinary reports and private intelligence. Critical notices (AGM, deadlines, imminent insolvency) bypass narrative throttling; no decision may silently disappear. Preserve existing expiry rules until reviewed and test default consequences explicitly.
- deterministic ordering and bounded history; preserve old saves, do not change simulation RNG merely to choose a title. Use a separate deterministic presentation selection if variants are useful.

## 5. Anti-repetition and pacing
- Semantic fingerprint: topic + actors + stakes + material evidence + action/phase. Do not count a paraphrase as novelty.
- One active storyline per relevant conflict, with cross-links instead of separate conflicting narratives.
- Relevance ranking: severity, change since last report, chairman authority, urgency, personal history, upcoming deadline and strategic relevance. Penalize recently repeated domains and unchanged evidence.
- Persistent unresolved issues should progress only on a material change: new ally, new evidence, missed commitment, credible offer, policy shift, approaching deadline, worsening consequences. Otherwise update existing case/history or concise digest, not a new repetitive decision.
- Vary the emotional rhythm: positive milestones, opportunities, dilemma, politics, ordinary news, recovery and quiet weeks. Do not manufacture a crisis every week.
- Closure is meaningful: fulfilled/broken commitment, resolution, departure, policy reversal, expired opportunity, or change of ownership. Recurrence should reference the previous episode and require materially new circumstances.
- Tune budgets for new noncritical stories/decisions per week from playtests; avoid hardcoding a universal mandatory event count.

## 6. Football narrative library
| Domain | Example grounded arc |
|---|---|
| Football | Poor results, staff disagreement, a manager's declining authority or recovery |
| Recruitment | Director and manager contest mandate; an external offer changes leverage |
| Academy | Local graduate's progression, family relationship, sale, later return |
| Medical | Availability disagreement, return-to-play decisions, subsequent injury outcome |
| Commercial | Partner offer creates conflict with club heritage or supporters |
| Finance | Financial pressure creates board disagreement over risk and investment |
| Boardroom | Actual shareholders form a coalition with existing voting power |
| Supporters | Ticket policy, identity, attendance and trust evolve together |
| Community | Council partnership, local football ties, competing public priorities |
| Dynasty | Succession disagreements, family ambitions and ownership continuity |
| Rivalries | Meaningful rivalry milestones and actual former staff/player affiliations |
| Heritage | Anniversaries, founding figures, records, changing club identity |

Cross-domain stories are particularly valuable. An academy player could become a star, leave under contentious circumstances, return as staff, and influence the next chairman's career — only if the existing player-to-person/history systems support these transitions. Do not script a guaranteed outcome or fabricate history.

## 7. Illustrative inbox beats (fictional examples, not implemented)
**Private — Director of Football: "I need to speak with you privately."** A real recruitment authority conflict; reference an actual past promise and a repeated incident only if recorded. Ask for the director's account, seek the manager's view, clarify existing mandates, or allow the matter to develop. Consequences: disclosure, counterreaction, commitment review or autonomous action.

**Consultation — Supporters' Trust: "Saturday's tribute means a great deal."** A club anniversary and surviving founding players, grounded in dates and history. Invite them, delegate to the trust, or connect the occasion with the club's next ambition. Different people receive credit.

**Opportunity — Head of Academy: "Our first international call-up."** Use actual international selection only if simulated; otherwise substitute a recorded milestone such as first-team debut or cup goal. Congratulate the family privately, celebrate publicly, or leave recognition to the academy head.

**Press — Northmarch Gazette: "Is the director being frozen out?"** A leak may follow a real unresolved dispute. Label unnamed sources and unconfirmed claims. Decline to comment, publicly reaffirm authority, or investigate the source.

**Report — Club Secretary: "Weekly football bulletin."** Actual results, position, youth cup progress and next opponent developments. No decision required.

Presentation: existing retro inbox, source/person, message type, concise body, context/history, meaningful choices, likely trade-offs, related story. No global visual redesign, unnecessary pop-ups or standalone narrative screen. Newspaper reflects public developments; it must not reveal private intelligence without a simulated disclosure.

## 8. Example branching arc: Who controls recruitment?
- Week 4: existing evidence shows manager/DoF disagreement.
- Week 7: DoF privately seeks clarity, referencing an actual past mandate.
- Week 9: player may investigate, mediate, reaffirm authority, revise mandate where permitted, or wait.
- Week 13: if pressure remains and an eligible actor has an incentive, a leak or board ally may emerge.
- Week 18: if an external club actually makes an offer, retention becomes a different dilemma.
- Week 23: reconciliation, departure, authority shift, an active unresolved disagreement, or another grounded outcome. Persist the history.
These are illustrative weeks, not a timed script. Every successor requires a new material fact or autonomous decision; early reconciliation ends the arc. No fictional agent approach, leak, offer or personal promise is to be presented as actual history unless supported by game state.

## 9. Pursue: chairman's personal agenda
Replace uniform-feeling pursuit with distinct intentions routed through the existing initiative and agenda systems:
| Intent | Gameplay |
|---|---|
| Investigate | Uncover evidence, source reliability and hidden motivations; possible dead ends. |
| Influence | Persuade a specific actor; concessions, leverage, trust and counteroffers. |
| Mobilise | Seek allies or supporters; coalitions with actual influence or voting rights. |
| Protect | Retain an important person, honor a promise or prepare succession; others can resist. |
| Develop | Build a relationship or commercial/football opportunity over time. |

Available pursuits arise from current stories and relationships, not static menu repetition. Preserve limited slots and attention. Allow different lengths, checkpoints, direct results, failed negotiations, interruption and counteraction. Competing actors act independently while the chairman pursues a goal. Review current initiative/commitment APIs before proposing new persistent fields. No guaranteed signing, vote, transfer or success without the existing domain checks.

## 10. Development roadmap
| Phase | Deliverable |
|---|---|
| N01 Narrative Director | Audit producers in both branches; classification, routing, semantic deduplication, material-change gating and instrumentation. Preserve existing behavior for mandatory messages. |
| N02 Character Intelligence | Use existing traits, ambitions, needs, memories, relationships and autonomous incentives. Identify gaps, not duplicate character model. |
| N03 Storyline Architecture | Persistent branching beats, links to commitments/initiatives, validation, resolution and history. Prototype one complete football/board conflict before expanding. |
| N04 Football Narrative Library | Grounded triggers for the twelve domains, positive and ordinary stories as well as crises; review authenticity. |
| N05 Dynamic Pursuit & Intrigue | Distinct intent behaviors, uncertainty, counteraction, and actual domain consequences. |
| N06 Inbox & Newspaper Experience | Make the above understandable in the existing mobile retro UX, no redesign. |
| N07 Narrative Quality Testing | Multi-seed playthroughs, content/decision audits, long-term consequences, save compatibility and UX verification. |

### Quality gates
Establish baseline before tuning: weekly messages/decisions, semantic repeat rate (same story and no changed evidence), repeat decisions per conflict, distribution by domain and emotional tone, story starts/closures, unique branching outcomes, time to resolution, pursuit diversity, meaningful consequences and mandatory deadline delivery. Track player-facing effects separately from text diversity. Compare same seeds and policies, preserve save/load, validate actual action effects and stale data. Test 1/5/10/20-season runs and manually inspect representative inbox sequences; do not claim enjoyment from counts alone. Existing economic stress tests are development checkpoints, not release certification. Do not regress financial controls or division transitions.

## 11. Claude review assignment (copy/paste)
Act as a senior simulation-game designer, systems/narrative architect and football-management UX specialist. Read this document and inspect both pinned builds plus the current heads of main and claude/loving-goodall-uv00vn. Compare their actual code and playable flows rather than their feature lists. Critique the concept, including what is unnecessary or likely to create repetitive or artificial gameplay. Map event producers, character/state ownership, inbox routing, expiry/default choices, commitments, schemes, Pursue, newspaper, memory and save migration in each build. Identify overlap, strengths, missing pieces, contradictory mechanisms and actual code locations. Recommend which existing components to reuse, replace, consolidate or leave alone. Propose a concrete Narrative Director architecture and phased implementation plan with testable acceptance criteria. Include at least three branching, state-grounded examples (football, governance and positive/heritage) and explain how actual player choices affect later outcomes. Keep the user as chairman, retain the existing retro mobile visual identity, avoid another parallel engine and do not blindly merge branches. Prioritize quality, narrative relevance, character agency and genuine consequences over feature quantity. Provide a critical written review and prioritized implementation proposal first; **do not modify either branch or deploy code in this review pass**. Flag uncertainties and distinguish inspected behavior from proposals. The owner will decide which implementation route to approve.
