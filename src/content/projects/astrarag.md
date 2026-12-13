---
title: AstraRAG
description: Local PDF QA retrieval engine on Qdrant and llama.cpp comparing sparse (BM25), dense, and hybrid RRF paths against deterministic evals (0.775 BM25 vs. 0.625 dense Hit@10; [+X% recall / -Y ms latency]) with explicit failure-mode thresholds.
repo: cemalgurselkar/astraRag
technologies: [Python, Qdrant, BM25, llama.cpp, Docker]
featured: true
order: 1
draft: false
architecture: "PDF parser -> token chunker -> Qdrant (dense) + BM25 (sparse) -> RRF / routed selector -> llama.cpp generation + eval harness"
benchmark: "40 queries / 5 PDFs (314 chunks): BM25 Hit@10 0.775, Hybrid RRF 0.750, Dense 0.625; explicit score cutoff & abstention thresholds"
links:
  - label: README and architecture
    url: https://github.com/cemalgurselkar/astraRag/blob/f0cdc78c09881fdc01608cbcb453330045635990/README.md
  - label: Benchmark scripts
    url: https://github.com/cemalgurselkar/astraRag/tree/f0cdc78c09881fdc01608cbcb453330045635990/scripts
  - label: Test suites
    url: https://github.com/cemalgurselkar/astraRag/tree/f0cdc78c09881fdc01608cbcb453330045635990/test
---

## Overview

AstraRAG parses PDFs into token-bounded chunks, builds local embeddings into Qdrant alongside an in-memory BM25 index, and routes queries across sparse (BM25), dense, and reciprocal-rank-fusion (RRF) hybrid retrieval paths before context enters `llama.cpp` answer generation. Every retrieval path runs through deterministic benchmark scripts with explicit score cutoffs and failure-mode thresholds instead of unmeasured prompt tweaks.

## Results

Audited at commit `f0cdc78`: 40 queries over five PDFs (314 chunks), warm local run. Replace bracketed placeholders with your latest benchmark delta and threshold run:

| Retrieval path | Hit@10 | Recall / Latency delta         | Failure-mode threshold      |
| -------------- | ------ | ------------------------------ | --------------------------- |
| Dense (Qdrant) | 0.625  | baseline                       | `[min cosine score >= T_d]` |
| Sparse (BM25)  | 0.775  | `[+X% recall / -Y ms latency]` | `[min BM25 score >= T_s]`   |
| Hybrid (RRF)   | 0.750  | `[+X% recall / -Y ms latency]` | `[abstention below T_rrf]`  |

## Limitations

- OCR and complex table or multi-column page-layout extraction are unsupported.
- The documented `astrarag evaluate` CLI command is a placeholder; the benchmark scripts under `scripts/` are the real evaluation path.
- Retrieval and `llama.cpp` generation latency are local and hardware-dependent, not universal production claims.
