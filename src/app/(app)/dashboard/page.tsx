
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calculator, Users, Star, HandHelping } from 'lucide-react';
import { useRole } from "@/hooks/useRole";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";
import { useUserCount } from "@/hooks/useUserCount";
import { CalculationsByUserChart } from "@/components/dashboard/calculations-by-user-chart";
import { AdClicksByUserChart } from "@/components/dashboard/ad-clicks-by-user-chart";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  calculationCount?: number;
};

type Statistics = {
  calculationClicks: number;
  adClicks: number;
}

export default function DashboardPage() {
  const { isAdmin, isLoading: isRoleLoading } = useRole();
  const router = useRouter();
  const firestore = useFirestore();
  const { userCount, isLoading: isUserCountLoading } = useUserCount();


  const topUserQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const usersCollectionRef = collection(firestore, 'users');
    return query(usersCollectionRef, orderBy('calculationCount', 'desc'), limit(1));
  }, [firestore]);

  const { data: topUserData, isLoading: isTopUserLoading } = useCollection<UserProfile>(topUserQuery);

  const statisticsDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'statistics', 'global');
  }, [firestore]);

  const { data: statisticsData, isLoading: isStatsLoading } = useDoc<Statistics>(statisticsDocRef);
  
  const usersCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);


  const topUser = topUserData?.[0];

  useEffect(() => {
    if (!isRoleLoading && !isAdmin) {
      router.push('/imposition-calculator');
    }
  }, [isAdmin, isRoleLoading, router]);

  if (isRoleLoading || isTopUserLoading || isStatsLoading || isUserCountLoading || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Painel</h1>
        <p className="text-muted-foreground">Bem-vindo de volta! Aqui está sua visão geral de análises.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cálculos Totais</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statisticsData?.calculationClicks ?? 0}</div>
            <p className="text-xs text-muted-foreground">Total de orçamentos calculados.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cliques em Anúncios</CardTitle>
            <HandHelping className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statisticsData?.adClicks ?? 0}</div>
            <p className="text-xs text-muted-foreground">Total de cliques nos banners.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuário Mais Engajado</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isTopUserLoading ? (
               <Loader2 className="h-6 w-6 animate-spin" />
             ) : topUser ? (
              <>
                <div className="text-xl font-bold truncate">{topUser.name}</div>
                <p className="text-xs text-muted-foreground">{topUser.calculationCount || 0} cálculos</p>
              </>
             ) : (
              <p className="text-sm text-muted-foreground">Nenhum dado.</p>
             )}
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuários Registrados</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userCount ?? 0}</div>
            <p className="text-xs text-muted-foreground">Total de usuários cadastrados.</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Cálculos por Usuário</CardTitle>
            <CardDescription>Visualização do total de cálculos por usuário.</CardDescription>
          </CardHeader>
          <CardContent>
            <CalculationsByUserChart collectionRef={usersCollectionRef} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Cliques em Anúncios por Usuário</CardTitle>
            <CardDescription>Visualização do total de cliques em anúncios por usuário.</CardDescription>
          </CardHeader>
          <CardContent>
            <AdClicksByUserChart collectionRef={usersCollectionRef} />
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
