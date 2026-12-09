'use client';

import { SessionProvider } from 'next-auth/react'; // v5 compatible
import { ReportPanelProvider } from '@/components/report/ReportPanel';

type Props = {
  children?: React.ReactNode;
};

const Providers = ({ children }: Props) => (
  <SessionProvider>
    <ReportPanelProvider>{children}</ReportPanelProvider>
  </SessionProvider>
);

export default Providers;
