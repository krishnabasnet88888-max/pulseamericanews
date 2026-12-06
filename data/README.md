# oil-burden-by-state.csv

Columns: state, average retail gasoline price (USD/gal), modelled monthly household gallons, resulting monthly cost, and that cost as a share of annualised median household income.

**What is real:** the state ranking of prices. The relative order follows the 2026 regional pattern — Hawaii and the Pacific highest, the Gulf South and Texas lowest.

**What is modelled, not measured:** the exact per-gallon figures are regional approximations rounded to the cent, not a pulled EIA series. Monthly gallons are a flat 48-60 band varied by state index, not a measured household consumption figure. Median income is the national figure applied to every state.

Replace the price column with the EIA PADD-level monthly series and the gallons column with state-level FHWA consumption before quoting any of these numbers in copy. The file exists so the link resolves and the shape of the data is visible, not so it can be cited.
**Known weakness:** burden_pct uses one national median income for all 51 jurisdictions, so it understates the burden in low-income states and overstates it in high-income ones. Treat the column as illustrative only.
