/** Sign-in stays hidden, and loads nothing, until the sign-in service is connected. */
export const accountsOn = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
