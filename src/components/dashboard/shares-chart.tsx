
"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useCollection } from "@/firebase";
import { Loader2, AlertTriangle } from "lucide-react";
import { CollectionReference, DocumentData } from "firebase/firestore";

type AnalyticsData = {
  url: string;
  shares: number;
}

const chartConfig = {
  shares: {
    label: "Compartilhamentos",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export function SharesChart({ collectionRef }: { collectionRef: CollectionReference<DocumentData> | null }) {
  const { data: analyticsData, isLoading, error } = useCollection<AnalyticsData>(collectionRef);
  
  const chartData = analyticsData
    ? analyticsData.map(item => ({
        link: item.url.replace(/https?:\/\//, '').split('/')[0], // Simplified URL name
        shares: item.shares,
      }))
    : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[200px] text-destructive">
        <AlertTriangle className="h-8 w-8 mb-2" />
        <p>Erro ao carregar dados.</p>
      </div>
    );
  }
  
  if (!chartData || chartData.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <p className="text-muted-foreground">Nenhum dado de compartilhamento disponível.</p>
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="link"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          interval={0}
          angle={-45}
          textAnchor="end"
          height={60}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Bar dataKey="shares" fill="var(--color-shares)" radius={4} />
      </BarChart>
    </ChartContainer>
  )
}
