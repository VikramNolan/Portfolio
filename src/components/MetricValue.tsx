"use client";

import CountUp from "./reactbits/CountUp";
import type { Metric } from "@/lib/content";

export default function MetricValue({ metric }: { metric: Metric }) {
  return (
    <CountUp
      to={metric.value}
      from={0}
      duration={1.9}
      delay={0.12}
      decimals={metric.decimals}
      separator={metric.separator ?? ""}
      prefix={metric.prefix ?? ""}
      suffix={metric.suffix ?? ""}
      trigger="view"
      className="count-up"
    />
  );
}
