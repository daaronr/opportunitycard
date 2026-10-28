# OpportunityCard model explorer

Public interactive model for the OpportunityCard research site:
https://opportunitycard-ten-years-on.netlify.app/model/.

`index.html` is a complete offline-capable calculator. It embeds a pure
`OpportunityModel` engine and a separate interface script. No network request is
needed to calculate, draw charts, share parameterized URLs or export a scenario.
The source is maintained in the existing `daaronr/opportunitycard` repository.
The adjacent research note and technical appendix provide the substantive context.

## Specification

This is an explicit specialization of the two-income/two-valuation mechanism
in the technical appendix, not an exact numerical transcription of the archival
LyX/Mathematica work. Income groups share the same two possible valuations;
the proportions differ. Utility is `theta*q - t`, production cost is `k*q*q/2`,
and the seller is a monopolist. Labels may be symmetrically misclassified.
Everyone's label is observed; there is no voluntary-disclosure equilibrium.

For a segment with high-valuation fraction `h`, screening profit is maximized by
`qH=thetaH/k`, `qL=max(0,(thetaL-h/(1-h)*(thetaH-thetaL))/k)`,
`tL=thetaL*qL`, `tH=thetaH*qH-(thetaH-thetaL)*qL`.
At `h=1`, the unused low offer is zero. These follow from low-type participation
and high-type incentive constraints. The resulting menu satisfies both types'
incentive and participation constraints. Indifferent buyers take the designated
entry. Low types receive zero consumer surplus.

The fixed-product view sets `q=1`, so unit cost is `k/2`, and compares selling at
`thetaL`, at `thetaH`, or not selling. Positive-profit price ties favor the lower
price; zero-profit ties favor no sales.

Segment proportions use Bayes' rule. Results average each type's outcomes over
its possible labels. Cost is averaged after evaluating the cost of each quality;
applying cost to average quality would be incorrect. Consumer metrics for an
income group divide by that group's population mass. Economy-wide measures
use the full population. Administration cost is a social resource cost per
person only in the labeled regime. It does not affect the firm's offers.

The weighted criterion is `wP*CS_poor_total + CS_rich_total + lambda*profit - admin`.
Weights change the criterion, not firms' choices. With both weights one it equals
net total surplus. Profit cannot fall from adding observable labels because the
firm can duplicate the pooled offer. Consumer or net social surplus need not rise.

No budgets, resale, cross-label arbitrage, competition, endogenous income,
voluntary disclosure, discount-only constraint or privacy equilibrium are modeled.
None of the defaults is an empirical estimate. Further research questions remain
on the technical appendix; no new novelty claim is made for these specifications.

## Verification and interface

Run `node tests/model.test.cjs` from the repository root. Checks cover:

- Known examples, corner exclusion and population accounting.
- Identical populations and uninformative labels reproducing pooled outcomes.
- Noisy-label composition, averaging of production cost and one-time social costs.
- Fixed-product pricing, market access, shutdown and exact ties.
- Welfare weights leaving offers unchanged.
- Direct quality-grid optimization with an independent IR/IC transfer-price LP.
- Incentives, participation, profit and accounting across 1,400 reproducible cases.
- Finite corner cases, safe URL parameter normalization and linear chart scales.

Scenario links use query parameters with `v=1`, leaving URL fragments available
for section links. CSV files include parameters, levels, changes and type-level
surplus. Defaults, preset values and slider bounds live in the embedded engine
and interface. Bar lengths use a common symmetric scale within each scenario.
Sensitivity curves use one shared linear vertical scale, labeled units and a
numeric sample table. Inspect actual browser geometry after changing chart code.

## Release

See the repository README for the existing Netlify site ID and clean-export
publication command. Keep the main note, appendix, root hub and sitemap linked
to `/model/`. A public source copy of the previously deployed note and appendix
was imported on October 28, 2026; private project-archive material stays outside
this repository. The older deployment directory is a historical snapshot.

## Browser verification (October 28, 2026)

Default and fixed-product presets, equal preferences, the 50% accuracy result,
scenario URL restoration and downloaded CSV contents were checked in the browser.
The page and tables fit a 390-pixel viewport without horizontal overflow. The
HTML includes all calculator code and styles; calculation requires no external
assets. Both script blocks pass Node syntax checks.

Bar **lengths** encode absolute changes on one common symmetric scale. The
nonzero default bars compare poorer/high-valuation with richer/high-valuation
consumer-surplus changes. Actual browser rectangles give this scale audit
(2% tolerance):

| Viewport | Expected length ratio | Measured ratio | Error | Result |
| --- | ---: | ---: | ---: | --- |
| 1280 px | 1.185185 | 1.185181 | 0.0004% | Pass |
| 390 px | 1.185185 | 1.185310 | 0.0106% | Pass |

Sensitivity curves connect 51 sampled settings. Discrete price switches in the
fixed-product model can create jumps; the numeric sample table and current-point
markers accompany the curves.
