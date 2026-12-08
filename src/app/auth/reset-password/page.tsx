import { checkResetToken } from '@/lib/passwordReset';
import ResetPasswordForm from './ResetPasswordForm';

/** The page the reset email links to. Checks the link first, then shows the new password form. */
const ResetPasswordPage = async ({ searchParams }: { searchParams: Promise<{ token?: string }> }) => {
  const { token = '' } = await searchParams;
  const email = await checkResetToken(token);

  if (!email) {
    return (
      <main>
        <div className="container py-4" style={{ maxWidth: 520 }}>
          <h1 className="text-center">Reset Password</h1>
          <div className="alert alert-warning" id="reset-link-invalid">
            This reset link has expired or was already used.
            {' '}
            <a href="/auth/forgot-password" className="alert-link">Ask for a new one</a>
            .
          </div>
        </div>
      </main>
    );
  }

  return <ResetPasswordForm token={token} email={email} />;
};

export default ResetPasswordPage;
