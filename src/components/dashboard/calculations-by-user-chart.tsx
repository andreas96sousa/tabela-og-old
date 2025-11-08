
"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useCollection } from "@/firebase"
import { Loader2, AlertTriangle } from "lucide-react"
import { CollectionReference, DocumentData } from "firebase/firestore"

type UserData = {
  name: string;
  calculationCount?: number;
}

const chartConfig = {
  calculations: {
    label: "Cálculos",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

export function CalculationsByUserChart({ collectionRef }: { collectionRef: CollectionReference<DocumentData> | null }) {
  const { data: usersData, isLoading, error } = useCollection<UserData>(collectionRef);
  
  const chartData = usersData
    ? usersData
      .filter(user => user.calculationCount && user.calculationCount > 0)
      .map(user => ({
        user: user.name || 'Anônimo',
        calculations: user.calculationCount || 0,
      }))
      .sort((a, b) => b.calculations - a.calculations) // Sort descending
      .slice(0, 5) // Take top 5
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
        <p className="text-muted-foreground">Nenhum cálculo foi realizado ainda.</p>
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={chartData} layout="vertical">
        <CartesianGrid horizontal={false} />
        <YAxis
          dataKey="user"
          type="category"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          width={80}
          tick={{ fontSize: 12 }}
        />
        <XAxis dataKey="calculations" type="number" hide />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Bar dataKey="calculations" fill="var(--color-calculations)" radius={4} layout="vertical" />
      </BarChart>
    </ChartContainer>
  )
}
