import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { STORE_CONFIG } from '../data/storeData';
import { buildWhatsAppUrl } from '../utils/storeLogic';

interface FloatingWhatsAppProps {
  hidden?: boolean;
}

export function FloatingWhatsApp({ hidden = false }: FloatingWhatsAppProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 200);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (hidden) return null;

  const waUrl = buildWhatsAppUrl(
    STORE_CONFIG.whatsappNumber,
    `Halo ${STORE_CONFIG.name}, saya butuh bantuan memilih aksesoris gadget.`
  );

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp NEXORA"
      aria-hidden={!scrolled}
      tabIndex={scrolled ? 0 : -1}
      className={`group btn-sheen fixed bottom-4 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-[#FFC82C] text-[#1A042B] shadow-[0_8px_22px_-4px_rgba(0,0,0,0.32)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:bg-[#F0B400] hover:shadow-[0_14px_26px_-6px_rgba(255,200,44,0.45)] active:translate-y-0 active:scale-95 sm:bottom-6 sm:right-6 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-2.5 ${
        scrolled
          ? 'translate-y-0 scale-100 opacity-100'
          : 'pointer-events-none translate-y-4 scale-90 opacity-0'
      }`}
    >
      <MessageCircle className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:rotate-12" aria-hidden="true" />
      <span className="hidden text-sm font-bold whitespace-nowrap sm:inline">WhatsApp</span>
    </a>
  );
}
