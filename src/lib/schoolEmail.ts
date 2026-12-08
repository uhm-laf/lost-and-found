/** Accounts use UH school emails, like jdoe@hawaii.edu. */
export const SCHOOL_EMAIL_DOMAIN = '@hawaii.edu';

export const isSchoolEmail = (email: string) => /^[^\s@]+@hawaii\.edu$/i.test(email.trim());
