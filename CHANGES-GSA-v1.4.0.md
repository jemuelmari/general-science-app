# General Science App — v1.4.0 (2026-11-30): Remediation + standard TOS

## TOS ayon sa Budget of Work
- Ang bilang ng items bawat competency = oras sa BOW ÷ kabuuang oras × bilang ng items. Ang % Weight ay laging galing sa oras.
- Term Exam: tinanggal ang "8 sa least learned / 4 sa iba". May ★ pa rin ang least learned, pero hindi na nito binabago ang bilang ng items. Kung na-finalize mo ang TE gamit ang v1.3.3, may babala sa TOS Generator: i-Unfinalize at i-Finalize ulit (kung wala pang kumuha).
- Term 1 Quiz 1: ginawang 10/10 ang hatian (dating 7/13).

## Remediation
- **Teacher → Remediation** (bago): mga hindi pumasa bawat test, mga competency na < 75%, practice status, retakes (max 2), Give code, Print retake papers.
- **Retake = parallel form**: pareho ang bilang ng items bawat competency at 70/30 ng orihinal; bago ang mga tanong sa mga competency na mahina ang estudyante.
- **Unang attempt ang nananatili** para sa Item Analysis, TOS at least learned. Hiwalay na naka-save ang mga retake.
- **Score sa grade** (`RETAKE_SCORE_RULE` sa config.js, default `'average'`): average ng unang attempt at pinakamataas na retake, hindi bababa sa unang attempt (gaya ng Recomputed Final Grade, DO 15 s. 2026). Puwedeng gawing `'highest'` o `'latest'`.
- **Student → Remediation Practice**: sinasagot ulit ang mga namali, may tamang sagot agad; hindi graded.
- **Paper Answers → Retake**: pag-encode ng retake sa papel (may Form code).
- **Question banks**: 432 bagong tanong para sa retakes (lahat ng quiz, ST at TE ng 3 term). PAKIBASA bago gamitin — ang id ay nagsisimula sa `r1-`, `r2-`, `r3-`.

## Backend
- Code.gs v1.15.0 — KAILANGANG I-REDEPLOY (Deploy → Manage deployments → Edit → New version).
