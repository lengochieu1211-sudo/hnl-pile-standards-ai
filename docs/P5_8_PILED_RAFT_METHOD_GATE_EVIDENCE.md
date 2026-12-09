# P5.8 Piled Raft Method / Applicability Gate

Source: TCVN 10304:2025, 7.4.5.1-7.4.5.7, standard pages 65-66.

No closed-form piled-raft capacity formula is invented. The gate verifies applicability and required interactions; final design requires numerical/spatial deformation and internal-force assessment. Undeclared or conflicting consolidation is REVIEW; an explicitly unfinished-consolidation site is prohibited per 7.4.5.3. Negative thickness, conflicting thickness, unsupported units, and ambiguous rock support are rejected. E supports MPa and kPa. Eight additional regression cases target input safety. This patch is a candidate; fresh CI and independent engineering review are required. Production numeric Excel export is blocked.

Independent scope cross-check: §7.4.5.2 explicitly covers large pile groups and large pile fields. Require engineer declaration `large_group=true/false` before positive eligibility, fail closed on missing/conflicting scope and negated soil. No numerical group-size threshold is invented. Four additional regression cases; all production numeric locks retained. Source: https://kiemdinhxaydungmiennam.com/tcvn-10304-2025-thiet-ke-mong-coc/ (secondary full-text reproduction; official standard catalog confirms active edition). This is a method-only candidate, not design certification.
