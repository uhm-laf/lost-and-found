'use client';

import { useSearchParams } from 'next/navigation';

/** Shows "password changed" on the Sign In page after a password reset. */
const ResetNotice = () => {
  const params = useSearchParams();
  if (params.get('reset') !== '1') return null;
  return (
    <div className="alert alert-success" id="reset-done">
      Your password was changed. Sign in with your new password.
    </div>
  );
};

export default ResetNotice;
