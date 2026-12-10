'use client';

import { SessionProvider } from 'next-auth/react'; // v5 compatible
import { ReportPanelProvider } from '@/components/report/ReportPanel';
import { ItemModalProvider } from '@/components/item/ItemModal';

type Props = {
  children?: React.ReactNode;
};

const Providers = ({ children }: Props) => (
  <SessionProvider>
    <ItemModalProvider>
      <ReportPanelProvider>{children}</ReportPanelProvider>
    </ItemModalProvider>
  </SessionProvider>
);

export default Providers;
