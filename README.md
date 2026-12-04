# AquaPlastic — Microplastics Water Data Analyzer

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24836336.svg)](https://doi.org/10.5281/zenodo.24836336)

**Research · Data Analytics · Environmental Sustainability**

AquaPlastic is a browser-based research platform for exploring published microplastic measurements in U.S. water bodies, comparing compatible records, and understanding analytical methods, treatment approaches and environmental implications. It supports evidence-informed water-quality research and the objectives of UN Sustainable Development Goals 6 (Clean Water and Sanitation) and 14 (Life Below Water).

**Live application:** https://microplastics-water-data-analyzer.pages.dev

**Developer:** Gandhimathi Muthuselvam

## Research modules

| Module | Purpose |
| --- | --- |
| Browse water records | Explore published measurements by water body and compare reported study records. |
| Drinking water analysis | Explore provisional bottled and treated drinking-water study summaries and estimate illustrative daily ingestion. |
| Treatment methodologies | Review capture, degradation and residual waste management approaches, including emerging research. |
| Methods & policy sources | Explore analytical methods, research references and policy resources. |
| U.S. comparison context | Examine additional geographic findings and measurement limitations. |
| Health context | Distinguish particle detection, exposure and health risk. |
| Plastic-use calculator | Estimate single-use plastic items avoided through reusable alternatives. |

## Geographic coverage

The main state-selection interface covers Maryland, Virginia, North Carolina and Washington, D.C. The repository also contains an initial Texas page for Galveston Bay tributaries; this is not counted as full dashboard coverage. Additional research context includes other U.S. water bodies and Great Lakes monitoring resources. Nationwide expansion is a future objective, not a claim of comprehensive current coverage.

## Data and methodological comparability

The application brings together published measurements and associated study information, including reported units, sample types, sampling dates, collection methods, particle size ranges and quality-control notes where available. Records link to original studies or data releases.

Before comparing measurements, consider:

- Sample matrix (water, sediment or other material).
- Sampling and analytical methods, including particle identification techniques.
- Particle size cutoffs and size ranges.
- Reporting units and the basis of measurement (volume, area, mass or particle count).
- Sampling locations, dates and available quality-control information.

For example, particles/km² describes surface abundance, whereas particles/L describes volumetric concentration. These are not directly interchangeable without additional appropriate measurements and assumptions. Even measurements expressed in the same units may not be comparable when methods or size cutoffs differ. Missing metadata should not be interpreted as zero. The platform retains study context rather than claiming universal harmonization.

## Scientific limitations

- Published records represent the sampled sites and dates, not continuous monitoring or statewide averages.
- Differences in sampling, laboratory methods and reporting conventions limit cross-study comparisons.
- Drinking-water ingestion estimates are illustrative, not individualized exposure or health-risk assessments.
- Detection alone does not establish adverse health effects. Treatment research summaries do not establish field-scale performance or regulatory approval.
- The plastic-use calculator estimates avoided items, not measured microplastic concentrations or environmental leakage.
- Policy references and research summaries should be checked against original sources for updates.

## Repository structure

```text
index.html                         Main dashboard and research modules
water-lookup-maryland.html          Maryland study records
water-lookup-virginia.html          Virginia study records
water-lookup-north-carolina.html    North Carolina study records
water-lookup-washington-dc.html     Washington, D.C. study records
water-lookup-texas.html             Initial Texas study page
scripts/check-source-links.py      Source-link checking utility
README.md                          Project documentation
LICENSE                            MIT license
```

## Run locally

The application uses static HTML, CSS and JavaScript. With Python 3 installed, open a terminal in the folder containing `index.html` and run:

```bash
python -m http.server 8000
```

On Windows, `py -m http.server 8000` can be used instead. Open http://localhost:8000 in your browser.

## Deployment

The application is intended for static hosting on Cloudflare Pages. Deploy the folder containing `index.html` and its supporting files, preserving their relative paths.

## Data sources and citation

When using a measurement in a report or publication, cite the original study or data release linked in the record. Follow the source's reuse terms for third-party data, figures and images.

Suggested software citation (before DOI assignment):

Muthuselvam, G. (2026). *AquaPlastic — Microplastics Water Data Analyzer* [Research software]. https://microplastics-water-data-analyzer.pages.dev

A version-specific Zenodo DOI and formal citation metadata should be added after the release details are confirmed.

## Future development

- Expand geographic coverage using traceable published datasets.
- Develop a more systematic methodological comparability and data harmonization framework.
- Improve documentation of polymer composition and analytical quality where supported by source studies.
- Evaluate predictive analytics using compatible datasets and independent validation before presenting model outputs as research findings.

## License

Original project code is released under the MIT License. See [LICENSE](LICENSE). Third-party materials remain subject to their respective source terms; the software license does not automatically grant rights to redistribute them.
