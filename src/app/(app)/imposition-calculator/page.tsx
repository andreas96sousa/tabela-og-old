
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { papers } from '@/lib/papers';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, UploadCloud, X, LogOut } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AdBanner } from '@/components/ads/ad-banner';
import { useRole } from '@/hooks/useRole';
import { useAuth, useUser, useFirestore } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { doc, updateDoc, increment, setDoc } from 'firebase/firestore';

type CalculationResult = {
  unitsPerSheet: number;
  sheetsNeeded: number;
  paperCost: number;
  cuttingCost: number;
  totalCost: number;
  layout: 'h' | 'v';
  error?: string;
};

type Orientation = 'h' | 'v';

export default function ImpositionCalculatorPage() {
  const { isAdmin } = useRole();
  const { user } = useUser();
  const firestore = useFirestore();

  const [width, setWidth] = useState<number | ''>('');
  const [height, setHeight] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [impression, setImpression] = useState('frente');
  const [paperId, setPaperId] = useState<string | undefined>(papers[0]?.id);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const auth = useAuth();
  const router = useRouter();

  const cuttingCostPerUnit = 0.05;

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setUploadedFile(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        alert('Por favor, selecione um arquivo de imagem (JPEG, PNG, etc).');
        e.target.value = ''; // Reset input
      }
    }
  };

  const calculateUnitsPerSheet = (sheetWidth: number, sheetHeight: number, itemWidth: number, itemHeight: number, hasBleed: boolean): { count: number; layout: Orientation } => {
    const margin = hasBleed ? 0.5 : 0;
    const itemW = itemWidth + margin;
    const itemH = itemHeight + margin;
  
    if (itemW <= 0 || itemH <= 0) return { count: 0, layout: 'h' };
    if ((itemW > sheetWidth && itemW > sheetHeight) || (itemH > sheetWidth && itemH > sheetHeight)) return { count: 0, layout: 'h' };

    // Orientation 1: Item not rotated (itemW x itemH) on Sheet (sheetWidth x sheetHeight)
    let countH = 0;
    if (itemW <= sheetWidth && itemH <= sheetHeight) {
      const countH_cols = Math.floor(sheetWidth / itemW);
      const countH_rows = Math.floor(sheetHeight / itemH);
      countH = countH_cols * countH_rows;
    }
  
    // Orientation 2: Item rotated (itemH x itemW) on Sheet (sheetWidth x sheetHeight)
    let countV = 0;
    if (itemH <= sheetWidth && itemW <= sheetHeight) {
      const countV_cols = Math.floor(sheetWidth / itemH);
      const countV_rows = Math.floor(sheetHeight / itemW);
      countV = countV_cols * countV_rows;
    }
  
    if (countH >= countV) {
      return { count: countH, layout: 'h' }; // 'h' for horizontal/not-rotated
    } else {
      return { count: countV, layout: 'v' }; // 'v' for vertical/rotated
    }
  };

  const incrementCalculationCount = async () => {
    if (!user || !firestore) return;
    
    // Increment user's personal count using set with merge to avoid errors
    const userDocRef = doc(firestore, 'users', user.uid);
    try {
      await setDoc(userDocRef, {
        calculationCount: increment(1)
      }, { merge: true });
    } catch (error) {
      // Errors are handled by the global error listener
    }

    // Increment global count
    const statsDocRef = doc(firestore, 'statistics', 'global');
    try {
      // Use set with merge to create the document if it doesn't exist
      await setDoc(statsDocRef, {
        calculationClicks: increment(1)
      }, { merge: true });
    } catch (error) {
      // Errors are handled by the global error listener
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    incrementCalculationCount();

    const commonError = {
      unitsPerSheet: 0, sheetsNeeded: 0, paperCost: 0, cuttingCost: 0, totalCost: 0, layout: 'h' as Orientation
    }

    if (!width || !height || !quantity || !paperId) {
      setResult({ ...commonError, error: "Por favor, preencha todos os campos." });
      return;
    }

    const selectedPaper = papers.find(p => p.id === paperId);
    if (!selectedPaper) {
        setResult({ ...commonError, error: "Papel selecionado não encontrado." });
      return;
    }

    let needsBleed = impression === 'frente-verso';
    
    if(quantity && width && height) {
      const { count: unitsWithoutBleed } = calculateUnitsPerSheet(selectedPaper.width, selectedPaper.height, width, height, false);
      
      if (unitsWithoutBleed > 0) {
          const sheetsNeededWithoutBleed = Math.ceil(quantity / unitsWithoutBleed);
          if (sheetsNeededWithoutBleed >= 5) {
              needsBleed = true;
          }
      } else if ( (width > selectedPaper.width && width > selectedPaper.height) || (height > selectedPaper.width && height > selectedPaper.height) ) {
          setResult({ ...commonError, error: "A peça é maior do que a área útil da folha." });
          return;
      }
    }

    const { count: unitsPerSheet, layout } = calculateUnitsPerSheet(selectedPaper.width, selectedPaper.height, width, height, needsBleed);

    if (unitsPerSheet === 0) {
      setResult({ ...commonError, error: "A peça é maior do que a área útil da folha." });
      return;
    }

    const sheetsNeeded = Math.ceil(quantity / unitsPerSheet);
    const sheetPrice = impression === 'frente-verso' ? selectedPaper.priceFrontBack : selectedPaper.priceFront;
    const paperCost = sheetsNeeded * sheetPrice;
    const cuttingCost = quantity * cuttingCostPerUnit;
    const totalCost = paperCost + cuttingCost;

    setResult({
      unitsPerSheet,
      sheetsNeeded,
      paperCost,
      cuttingCost,
      totalCost,
      layout,
    });
  };

  const renderImpositionPreview = () => {
    if (!result || result.error || !uploadedFile || !width || !height || !paperId || result.unitsPerSheet === 0) return null;
  
    const paper = papers.find(p => p.id === paperId)!;
    const containerAspectRatio = paper.width / paper.height;
    
    const itemIsRotated = result.layout === 'v';
    const itemW = itemIsRotated ? height : width;
    const itemH = itemIsRotated ? width : height;
  
    const cols = Math.floor(paper.width / (itemW + 0.2));
    const rows = Math.floor(paper.height / (itemH + 0.2));
  
    const items = Array.from({ length: Math.min(result.unitsPerSheet, cols * rows) });

    return (
      <Card>
        <CardHeader>
          <CardTitle>Visualizador de Imposição</CardTitle>
          <CardDescription>Prévia de como seus itens serão dispostos na folha.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center p-4 bg-muted/50 rounded-lg">
          <div 
            className="bg-white shadow-lg grid gap-0.5"
            style={{ 
              aspectRatio: containerAspectRatio,
              width: '100%',
              maxWidth: '500px',
              gridTemplateColumns: `repeat(${cols}, 1fr)`,
              gridTemplateRows: `repeat(${rows}, 1fr)`,
              border: '1px dashed #aaa',
              padding: `2px`,
              backgroundColor: '#ccc'
            }}
          >
            {items.map((_, index) => (
               <div key={index} className="bg-white flex items-center justify-center overflow-hidden relative border border-dashed border-red-500/50">
                 <img 
                   src={uploadedFile} 
                   alt={`Item ${index + 1}`} 
                   className="object-contain"
                   style={{
                     width: '100%',
                     height: '100%',
                     transform: itemIsRotated ? 'rotate(90deg)' : 'none',
                   }}
                 />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calculadora de Imposição</h1>
          <p className="text-muted-foreground">Calcule custos de impressão e visualize o layout de imposição.</p>
        </div>
        {!isAdmin && user && (
          <Button variant="ghost" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </Button>
        )}
      </header>
      <div className="grid lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Parâmetros do Trabalho</CardTitle>
              <CardDescription>Insira os detalhes do seu trabalho de impressão.</CardDescription>
            </CardHeader>
            <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="width">Largura da Peça (cm)</Label>
                  <Input id="width" type="number" step="0.1" value={width} onChange={e => setWidth(parseFloat(e.target.value) || '')} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Altura da Peça (cm)</Label>
                  <Input id="height" type="number" step="0.1" value={height} onChange={e => setHeight(parseFloat(e.target.value) || '')} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantidade</Label>
                <Input id="quantity" type="number" value={quantity} onChange={e => setQuantity(parseInt(e.target.value) || '')} required />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="impression">Impressão</Label>
                  <Select value={impression} onValueChange={setImpression}>
                    <SelectTrigger id="impression">
                      <SelectValue placeholder="Selecione o tipo de impressão" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="frente">Frente</SelectItem>
                      <SelectItem value="frente-verso">Frente e Verso</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paper">Tipo de Papel</Label>
                  <Select value={paperId} onValueChange={setPaperId}>
                    <SelectTrigger id="paper">
                      <SelectValue placeholder="Selecione um papel" />
                    </SelectTrigger>
                    <SelectContent>
                      {papers.map(paper => (
                        <SelectItem key={paper.id} value={paper.id}>
                          {paper.name} ({paper.weight})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              </form>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
                <CardTitle>Arte (Opcional)</CardTitle>
                <CardDescription>Faça o upload de uma imagem para visualizar a imposição.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 {uploadedFile ? (
                     <div className="relative h-32 w-full rounded-md border flex items-center justify-center bg-muted">
                        <img src={uploadedFile} alt="Preview" className="max-h-full max-w-full object-contain" />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-1 right-1 h-6 w-6 bg-background/50 hover:bg-background"
                          onClick={() => {
                            setUploadedFile(null);
                            const input = document.getElementById('file-upload') as HTMLInputElement;
                            if(input) input.value = '';
                          }}
                        >
                          <X className="h-4 w-4"/>
                          <span className="sr-only">Remover arquivo</span>
                        </Button>
                    </div>
                  ) : (
                    <Label htmlFor="file-upload" className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-background hover:bg-muted">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Clique para enviar</span> ou arraste e solte</p>
                            <p className="text-xs text-muted-foreground">PNG, JPG</p>
                        </div>
                        <Input id="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                    </Label>
                  )}
                <Button onClick={handleSubmit} type="button" className="w-full">Calcular</Button>
            </CardContent>
          </Card>
        </div>
        
        <div className='space-y-8'>
          {result && (
            <Card>
              <CardHeader>
                <CardTitle>Resultado do Cálculo</CardTitle>
              </CardHeader>
              <CardContent>
                {result.error ? (
                  <Alert variant="destructive">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle>Erro no Cálculo</AlertTitle>
                    <AlertDescription>{result.error}</AlertDescription>
                  </Alert>
                ) : (
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between"><span>Unidades por folha:</span> <strong className="font-medium">{result.unitsPerSheet}</strong></div>
                    <div className="flex justify-between"><span>Folhas necessárias:</span> <strong className="font-medium">{result.sheetsNeeded}</strong></div>
                    <div className="flex justify-between border-t pt-3 mt-3"><span>Custo Total do Papel:</span> <strong className="font-medium">R$ {result.paperCost.toFixed(2)}</strong></div>
                    <div className="flex justify-between"><span>Custo Total do Corte:</span> <strong className="font-medium">R$ {result.cuttingCost.toFixed(2)}</strong></div>
                    <div className="flex justify-between text-lg font-bold border-t pt-3 mt-3"><span>Total:</span> <span>R$ {result.totalCost.toFixed(2)}</span></div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          {renderImpositionPreview()}
        </div>
      </div>

      {!isAdmin && <div className="mt-8"><AdBanner /></div>}

      <Accordion type="single" collapsible className="w-full mt-8">
        <AccordionItem value="item-1">
          <AccordionTrigger>
            <h2 className="text-xl font-semibold">Tabela de Papéis Disponíveis</h2>
          </AccordionTrigger>
          <AccordionContent>
            <Card>
              <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-muted">
                            <tr>
                                <th className="px-4 py-2">Nome</th>
                                <th className="px-4 py-2">Gramatura</th>
                                <th className="px-4 py-2 whitespace-nowrap">Área útil (cm)</th>
                                <th className="px-4 py-2 whitespace-nowrap">Preço Frente (R$)</th>
                                <th className="px-4 py-2 whitespace-nowrap">Preço F&V (R$)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {papers.map(paper => (
                                <tr key={paper.id} className="border-b">
                                    <td className="px-4 py-2">{paper.name}</td>
                                    <td className="px-4 py-2">{paper.weight}</td>
                                    <td className="px-4 py-2">{paper.width}x{paper.height}</td>
                                    <td className="px-4 py-2">{paper.priceFront.toFixed(2)}</td>
                                    <td className="px-4 py-2">{paper.priceFrontBack.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                  </div>
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      
      {!isAdmin && <div className="mt-8"><AdBanner /></div>}
    </div>
  );
}

    