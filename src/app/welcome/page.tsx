import { redirect } from 'next/navigation';

/** The splash page moved to the main address (/). Old /welcome links go there. */
const WelcomeRedirect = () => redirect('/');

export default WelcomeRedirect;
