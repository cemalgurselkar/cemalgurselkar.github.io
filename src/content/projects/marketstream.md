---
title: MarketStream
description: Streaming market-data pipeline with partitioned Kafka ingestion, PySpark processing, tiered Parquet/DuckDB storage, and FastAPI serving—measuring consumer lag and bounded backpressure (11,569 events/s durable writes under 50k/s load; [p99 latency < Y ms]).
repo: cemalgurselkar/fast_orderbook
technologies: [Kafka, PySpark, DuckDB, FastAPI, Airflow]
featured: true
order: 2
draft: false
architecture: "Exchange ingest -> Kafka (symbol-partitioned topics) -> PySpark stream jobs -> Parquet / DuckDB storage tiers -> Airflow -> FastAPI"
benchmark: "Durable writer: 11,569 events/s under 50,000 events/s requested load (consumer lag & backlog tracked"
links:
  - label: README
    url: https://github.com/cemalgurselkar/fast_orderbook/blob/c1a2592cf79e9cf868c268599a7fb1a330962f83/README.md
  - label: Benchmark report
    url: https://github.com/cemalgurselkar/fast_orderbook/blob/c1a2592cf79e9cf868c268599a7fb1a330962f83/reports/benchmark_report_2026-09-10_17-44-28.md
  - label: Captured test report
    url: https://github.com/cemalgurselkar/fast_orderbook/blob/c1a2592cf79e9cf868c268599a7fb1a330962f83/reports/test_report_2026-09-10_18-53-56.md
---

## Overview

MarketStream decouples exchange ingestion from partitioned Kafka topics, PySpark stream processing, tiered Parquet and DuckDB storage, Airflow batch orchestration, and FastAPI query serving. Separating ingestion rate from durable write throughput exposes consumer group lag, partition queue depth, and bounded backpressure directly instead of hiding drops behind async buffers.

## Results

Audited at commit `c1a2592`. Replace bracketed placeholders with your target or latest p99 and lag ceiling:

| Measure             | Value                  | Context                                                                                      |
| ------------------- | ---------------------- | -------------------------------------------------------------------------------------------- |
| Durable writer rate | 11,569 events/s        | Recorded run requesting 50,000 events/s across partitioned Kafka ingestion; backlog tracked. |
| End-to-end latency  | `[p99 latency < Y ms]` | Sampled ingestion-to-DuckDB visibility under bounded consumer lag `[max lag <= L events]`.   |
| Captured tests      | 23 passed              | Recorded by the checked-in test report in its captured environment.                          |

## Limitations

- Requested producer event rate is not sustained durable throughput.
- The recorded 50,000 events/s load exceeded the 11,569 events/s durable writer rate and accumulated measurable backlog.
- Results describe a captured local environment, not guaranteed live-market performance.
