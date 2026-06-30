import { createContext, useContext, useState } from 'react';

/**
 * Contexte de titre de page : chaque page appelle usePageTitle(title)
 * au montage, et la TopBar (affichee une seule fois, en haut de
 * l'application) lit ce titre pour l'afficher avec la date du jour.
 * Evite de repeter un Header dans chaque page individuellement.
 */
const PageTitleContext = createContext(null);

export function PageTitleProvider({ children }) {
  const [title, setTitle] = useState('Dashboard');
  const [subtitle, setSubtitle] = useState(null);
  return (
    <PageTitleContext.Provider value={{ title, subtitle, setTitle, setSubtitle }}>
      {children}
    </PageTitleContext.Provider>
  );
}

export function usePageTitleContext() {
  return useContext(PageTitleContext);
}

/** A appeler dans chaque page : usePageTitle('Centre d'Alertes', 'Sous-titre optionnel') */
export function usePageTitle(title, subtitle) {
  const ctx = usePageTitleContext();
  if (ctx && ctx.title !== title) ctx.setTitle(title);
  if (ctx && ctx.subtitle !== subtitle) ctx.setSubtitle(subtitle ?? null);
}
