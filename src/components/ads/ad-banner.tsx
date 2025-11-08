'use client';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, increment } from 'firebase/firestore';

// Nota para o desenvolvedor:
// Este é um componente de espaço reservado para anúncios.
// Para exibir anúncios reais, você precisará se inscrever em uma rede de anúncios
// como o Google AdSense, obter seu código de anunciante e colá-lo aqui.
// O código geralmente se parece com uma tag <script> ou <ins>.

export function AdBanner() {
  const firestore = useFirestore();
  const { user } = useUser();

  const handleAdClick = async () => {
    if (!firestore) return;

    // Increment global ad clicks count
    const statsDocRef = doc(firestore, 'statistics', 'global');
    try {
      await setDoc(statsDocRef, { adClicks: increment(1) }, { merge: true });
    } catch (error) {
      // Errors are handled by the global error listener
    }

    // Increment user-specific ad clicks count
    if (user) {
      const userDocRef = doc(firestore, 'users', user.uid);
      try {
        await setDoc(userDocRef, { adClicks: increment(1) }, { merge: true });
      } catch (error) {
        // Errors are handled by the global error listener
      }
    }
  };

  // Ambiente de desenvolvimento: Exibe um espaço reservado claro.
  if (process.env.NODE_ENV === 'development') {
    return (
      <div 
        onClick={handleAdClick}
        className="flex items-center justify-center w-full h-24 bg-muted/50 border border-dashed rounded-lg cursor-pointer"
      >
        <span className="text-muted-foreground text-sm">Anúncio (Clique para testar)</span>
      </div>
    );
  }

  // Ambiente de produção: Renderize seu código de anúncio aqui.
  // ATENÇÃO: Substitua o div abaixo pelo seu código de anúncio real.
  return (
    <div 
      onClick={handleAdClick}
      className="flex items-center justify-center w-full h-24 bg-muted/50 border border-dashed rounded-lg cursor-pointer"
    >
        {/* 
          Exemplo de como o código do Google AdSense poderia ser:
          <ins className="adsbygoogle"
               style={{ display: 'block' }}
               data-ad-client="ca-pub-SEU_ID_DE_CLIENTE"
               data-ad-slot="SEU_ID_DE_SLOT"
               data-ad-format="auto"
               data-full-width-responsive="true"></ins>
          <script>
               (adsbygoogle = window.adsbygoogle || []).push({});
          </script>
        */}
         <span className="text-muted-foreground text-sm">Anúncio</span>
    </div>
  );
}
