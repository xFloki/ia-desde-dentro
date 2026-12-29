# Impact and regulation

A model can work well and still do harm: it treats one group worse, reveals private data, or decides something nobody can appeal against. This guide explains the main problems and what European law requires. It is teaching material, not legal advice. Dates checked on 28 December 2026.

## Bias: measure before having opinions

A model learns from historical data, injustices included. Removing the "sex" or "origin" column is not enough, because other columns (postcode, education) give it away.

Besides, "fair" means several things, and they do not always fit together. In [this experiment](equidad.py) the same score is well calibrated in both groups and the same threshold is applied:

| Group | Base rate | False positives | False negatives |
|---|---|---|---|
| A | 40% | 19% | 50% |
| B | 60% | 50% | 19% |

Group B suffers many more false positives and group A many more false negatives. It is not a mistake in the code: when the base rates differ, and except in extreme cases such as a perfect predictor, calibration and error rates cannot be equalised at the same time ([Kleinberg et al., 2016](https://arxiv.org/abs/1609.05807)). Choosing which criterion matters is a decision for people.

**What to do:** measure the errors by group, not just the average accuracy, and document them in a [model card](https://arxiv.org/abs/1810.03993) and a [datasheet for the data](https://arxiv.org/abs/1803.09010).

## Privacy

Language models can memorise fragments of their training data and [repeat them if asked in a certain way](https://arxiv.org/abs/2012.07805). Repetition makes the problem worse, and that is why [deduplicating the data](https://arxiv.org/abs/2107.06499) helps.

**What to do:** do not train on personal data you do not need. In a RAG system, check permissions at search time, not after generating. If there is personal data, the GDPR applies just as it always has.

## Energy

Data centres used about 415 TWh in 2024, around 1.5% of the world's electricity, and in 2025 the International Energy Agency projected [about 945 TWh for 2030](https://www.iea.org/reports/energy-and-ai/executive-summary). That is **all** data centres, not just AI. The uncertainty is large: for 2035 its scenarios range from 700 to 1,700 TWh.

**What to do:** use the smallest model that solves the task, reuse caches and do not repeat computations. These are the techniques in [module 21](../modulos/21-inferencia/README.en.md).

## The European AI Act

[Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) regulates the **use** according to its risk, not the technique. In July 2026 it was amended by [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/legal-content/EN-ES/TXT/?uri=CELEX%3A32026R1744), the "digital omnibus", which delayed the high-risk obligations.

| Risk | Examples | What it implies |
|---|---|---|
| Unacceptable | Social scoring; emotion recognition at work or school | Forbidden, with limited exceptions |
| High | Screening CVs, marking exams, granting credit | Allowed with strict obligations |
| Transparency | Chatbots, deepfakes, generated content | You have to disclose or mark it |
| Minimal | Spam filters, video games | No new obligations |

General-purpose models have rules of their own.

### When each thing applies

| Date | What applies |
|---|---|
| 2 February 2025 | First prohibitions and AI literacy |
| 2 August 2025 | Governance and general-purpose models |
| 2 August 2026 | General application, including transparency |
| 2 December 2026 | Ban on systems that generate non-consensual sexual content or child abuse material. End of the grace period for marking generated content |
| 2 December 2027 | High risk because of its use (Annex III) |
| 2 August 2028 | High risk inside regulated products (Annex I) |

Sources: [European Commission](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai) and, for the marking deadline, [Council of the EU](https://www.consilium.europa.eu/en/policies/artificial-intelligence-act/timeline-artificial-intelligence/).

Many articles from before July 2026 say that the high-risk rules apply from August 2026. That is no longer the case.

Fines reach 35 million euros or 7% of worldwide turnover for prohibited practices, and 15 million or 3% for other obligations; the higher figure applies, or the lower one for an SME ([European Commission](https://digital-strategy.ec.europa.eu/en/faqs/navigating-ai-act)).

### In Spain

The Spanish Agency for the Supervision of AI (AESIA) publishes [free practical guides](https://aesia.digital.gob.es/es/guias), in Spanish. They are not binding, but they work as a map. To start with: the [introductory guide](https://aesia.digital.gob.es/storage/media/01-guia-introductoria-al-reglamento-de-ia.pdf) and the one with [practical examples](https://aesia.digital.gob.es/storage/media/02-guia-practica-y-ejemplos-para-entender-el-reglamento-de-ia.pdf).

## Questions before publishing something with AI

1. Who is harmed by a mistake, and can that person complain?
2. Have you measured the errors by group?
3. Does the user know they are talking to an AI?
4. What personal data goes in, where is it stored and who sees it?
5. Which risk level does this use fall into?
6. Who can switch it off?
