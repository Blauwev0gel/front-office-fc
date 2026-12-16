# Executive board — PSV-inspired integrated experiment
14 December 2026. Owner approved integration into existing game, not a second engine.
## Research and design
Read GAME_VISION, GAMEPLAY_DEVELOPMENT_FRAMEWORK, foundation/02_PEOPLE_AND_AUTHORITY, foundation/05_FOOTBALL_OPERATIONS, recruitment/COMPARATIVE_OPERATING_MODELS and STAFF_AND_OPERATIONS, indie-management/COMPARATIVE_PROFILES. PSV is organisational reference: periodic directors' meetings, separate budgets, permanent recruitment and succession. Public source: https://www.psv.nl/media/artikel/psv-play-unieke-beelden-van-de-transferzomer-in-ever-change-a-winning-team (full film not reviewed). Football Executive is game-feel reference, not allocation of player responsibilities. Reject manual owner player search/bidding and recurring compulsory approvals. Club view boardroom is always accessible; factual agenda, proposed perimeter, staff execution and minutes. Finance rejects overcommitment; agreements change available resources, not mood/ratings. Same engine and calendar. User can decline to adopt or revise agreement. Existing saves retain legacy recruitment until first agreement; next-season agreement required to resume incoming recruitment, paid staff persist. Scope: annual gross fee envelope, single-deal authority, additional weekly player payroll above initial baseline, reserve, added local part-time scouts, existing academy specialist, protection of selected starters. Actual board staffing charges flow through department payroll; academy cost is existing engine's rate, not illustrative €45. Fixture observations derive from match deltas. New recruitment path uses public appearances/contract/quote, no hidden rating for ranking. TD considers existing squad plan (legacy internal rating-based need still present), targets based on actual observations and terms. Opening summer without evidence cannot buy; no artificial deadline events. Per-deal exceptions request perimeter review rather than selecting a player. This is a bounded experiment, not full PSV organisation. Existing youth pathway/loans and other departments continue; full cross-department budget encumbrance, staff markets, persistent multi-position watchlists, negotiation, protected loan/contract/exit policy, human mobile play and story evolution remain gaps. Budget figures are synthetic game calibration. No main or Pages changes.
## Verification
Base 4dedd81b3cde0e1b93bb7d244f187b6fde50bd65. Full England data 1088 clubs. Binfield seed 111, eight playing weeks, two policies. JS sandbox with CommonJS shims, not Node/browser. Checks and results:
```json
{
  "checks": [
    {
      "name": "Actual scout payroll +0",
      "pass": true
    },
    {
      "name": "Agreement stored",
      "pass": true
    },
    {
      "name": "No opening purchase without observations",
      "pass": true
    },
    {
      "name": "Fixture reports produced",
      "pass": true
    },
    {
      "name": "Mandate and evidence survive reload",
      "pass": true
    },
    {
      "name": "World integrity",
      "pass": true
    },
    {
      "name": "Scout observations positive and tied to fixtures",
      "pass": true
    },
    {
      "name": "Actual scout payroll +2",
      "pass": true
    },
    {
      "name": "Agreement stored",
      "pass": true
    },
    {
      "name": "No opening purchase without observations",
      "pass": true
    },
    {
      "name": "Fixture reports produced",
      "pass": true
    },
    {
      "name": "Mandate and evidence survive reload",
      "pass": true
    },
    {
      "name": "World integrity",
      "pass": true
    },
    {
      "name": "Scout observations positive and tied to fixtures",
      "pass": true
    },
    {
      "name": "Finance rejects unaffordable agreement",
      "pass": true
    },
    {
      "name": "Rejected proposal does not activate mandate",
      "pass": true
    },
    {
      "name": "tests/academy.test.cjs",
      "pass": true
    },
    {
      "name": "tests/president.test.cjs",
      "pass": true
    },
    {
      "name": "tests/world.test.cjs",
      "pass": true
    }
  ],
  "runs": [
    {
      "startCash": 22804,
      "endCash": 12243,
      "scouts": 0,
      "focus": "balanced",
      "samples": [
        {
          "week": 1,
          "cash": 18714,
          "assignments": 2,
          "reportCount": 0,
          "targets": [
            {
              "name": "Theo Scott",
              "age": 24,
              "minutes": 0
            },
            {
              "name": "Callum Lewis",
              "age": 20,
              "minutes": 0
            },
            {
              "name": "Freddie Wilson",
              "age": 18,
              "minutes": 0
            }
          ],
          "agenda": "Scouts gathering fixture evidence"
        },
        {
          "week": 3,
          "cash": 9212,
          "assignments": 2,
          "reportCount": 2,
          "targets": [
            {
              "name": "Theo Scott",
              "age": 24,
              "minutes": 90
            },
            {
              "name": "Callum Lewis",
              "age": 20,
              "minutes": 90
            },
            {
              "name": "Freddie Wilson",
              "age": 18,
              "minutes": 0
            }
          ],
          "agenda": "Scouts gathering fixture evidence"
        },
        {
          "week": 8,
          "cash": 12243,
          "assignments": 1,
          "reportCount": 5,
          "targets": [
            {
              "name": "Theo Scott",
              "age": 24,
              "minutes": 180
            },
            {
              "name": "Callum Lewis",
              "age": 20,
              "minutes": 180
            },
            {
              "name": "Freddie Wilson",
              "age": 18,
              "minutes": 90
            }
          ],
          "agenda": "Succession planning"
        }
      ],
      "reportCount": 5,
      "spent": 0,
      "reviewDue": true
    },
    {
      "startCash": 22804,
      "endCash": 11842,
      "scouts": 2,
      "focus": "youth",
      "samples": [
        {
          "week": 1,
          "cash": 18635,
          "assignments": 4,
          "reportCount": 0,
          "targets": [
            {
              "name": "Freddie Wilson",
              "age": 18,
              "minutes": 0
            },
            {
              "name": "Isaac Kelly",
              "age": 18,
              "minutes": 0
            },
            {
              "name": "Oliver Price",
              "age": 18,
              "minutes": 0
            },
            {
              "name": "Reuben Evans",
              "age": 18,
              "minutes": 0
            },
            {
              "name": "Liam Johnson",
              "age": 18,
              "minutes": 0
            }
          ],
          "agenda": "Scouts gathering fixture evidence"
        },
        {
          "week": 3,
          "cash": 8974,
          "assignments": 4,
          "reportCount": 4,
          "targets": [
            {
              "name": "Freddie Wilson",
              "age": 18,
              "minutes": 90
            },
            {
              "name": "Isaac Kelly",
              "age": 18,
              "minutes": 90
            },
            {
              "name": "Oliver Price",
              "age": 18,
              "minutes": 90
            },
            {
              "name": "Reuben Evans",
              "age": 18,
              "minutes": 90
            },
            {
              "name": "Liam Johnson",
              "age": 18,
              "minutes": 0
            }
          ],
          "agenda": "Scouts gathering fixture evidence"
        },
        {
          "week": 8,
          "cash": 11842,
          "assignments": 0,
          "reportCount": 10,
          "targets": [
            {
              "name": "Freddie Wilson",
              "age": 18,
              "minutes": 180
            },
            {
              "name": "Isaac Kelly",
              "age": 18,
              "minutes": 180
            },
            {
              "name": "Oliver Price",
              "age": 18,
              "minutes": 180
            },
            {
              "name": "Reuben Evans",
              "age": 18,
              "minutes": 180
            },
            {
              "name": "Liam Johnson",
              "age": 18,
              "minutes": 165
            }
          ],
          "agenda": "Succession planning"
        }
      ],
      "reportCount": 10,
      "spent": 0,
      "reviewDue": true
    }
  ]
}
```
Human test pending; no claim of fun. The approved chat interaction is translated into three compact sections within the existing club page, not separate demo. Existing academy and squad views preserved.
