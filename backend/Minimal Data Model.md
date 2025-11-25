Minimal Data Model

Focus on these 6 core entities.

1. Transfer

| Field            | Type          | Notes                                   |
|------------------|---------------|-----------------------------------------|
| id               | string (UUID) | Primary key                             |
| clientReference  | string        | For idempotency + client tracking       |
| idempotencyKey   | string        | Used to detect replays                  |
| fromTerritory    | string        | Territory code                          |
| toTerritory      | string        | Territory code                          |
| sourceCurrency   | string        | ISO code                                |
| targetCurrency   | string        | ISO code                                |
| sourceAmount     | number        | Requested amount                        |
| targetAmount     | number        | After FX                                |
| fxRateId         | string        | FK → FXRates                            |
| routeId          | string        | FK → RoutingRules                       |
| status           | string        | PENDING, SETTLED, FAILED_COMPLIANCE, etc.|
| complianceStatus | string        | PASSED, FLAGGED, BLOCKED                |
| complianceReason | string        | Short text reason                       |
| createdAt        | datetime      |                                         |
| settledAt        | datetime      |                                         |
| traceId          | string        | For logs/traces                         |


2. LedgerEntry (double entry)

| Field       | Type    | Notes                         |
|-------------|---------|------------------------------|
| id          | string  | PK                           |
| transferId  | string  | FK → Transfer                |
| territory   | string  |                              |
| accountId   | string  | Logical account              |
| currency    | string  |                              |
| amount      | number  | Always positive              |
| direction   | string  | DEBIT or CREDIT              |
| createdAt   | datetime|                              |

For each transfer, you write at least two entries (one debit, one credit).

3. Territories

| Field               | Type    | Notes                      |
|---------------------|---------|----------------------------|
| code                | string  | PK (e.g. TT, SLU)          |
| name                | string  |                            |
| baseCurrency        | string  |                            |
| region              | string  | For data residency hints    |
| settlementAccountId | string  | Default ledger account      |
| active              | bool    |                            |

Adding a new row here is part of onboarding a territory.

4. RoutingRules

| Field           | Type    | Notes                                           |
|-----------------|---------|-------------------------------------------------|
| id              | string  | PK                                              |
| fromTerritory   | string  |                                                 |
| toTerritory     | string  |                                                 |
| currency        | string  | For this route’s settlement currency            |
| maxAmount       | number  | Optional                                        |
| costScore       | number  | Lower = cheaper                                 |
| speedScore      | number  | Lower = faster                                  |
| complianceScore | number  | Lower = less risk                               |
| routeCode       | string  | e.g. SWIFT_A, CORR_B                            |
| active          | bool    |                                                 |

Router chooses rule with best blend of cost/speed/compliance that meets constraints.

5. ComplianceRules

For hackathon, keep this simple: rules as JSON expressions or basic types.

| Field      | Type    | Notes                                                                            |
|------------|---------|----------------------------------------------------------------------------------|
| id         | string  | PK                                                                               |
| name       | string  | e.g. MaxAmountPerTxn                                                             |
| phase      | string  | PRE_TXN or POST_TXN                                                              |
| expression | string  | e.g. mini-DSL or JSON like {"field":"sourceAmount","op":">","value":100000}      |
| severity   | string  | WARN, BLOCK                                                                      |
| active     | bool    |                                                                                  |

Your compliance_engine evaluates these for each transfer.

6. FXRates

| Field   | Type     | Notes                |
|---------|----------|----------------------|
| pair    | string   | USD/TTD              |
| rate    | number   |                      |
| source  | string   | MockFeed / DailyFile |
| asOf    | datetime |                      |
