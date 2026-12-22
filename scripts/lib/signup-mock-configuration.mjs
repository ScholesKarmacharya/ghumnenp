// Explicit local UI fixture. This is NOT the hosted Ghumne password policy.
// status: mock renders the form while the real signup handler refuses Auth calls.
export const signupMockConfiguration = JSON.stringify({
  status: "mock",
  projectRef: "enyfguwoqhcprqeuhain",
  confirmationRequired: true,
  confirmationRedirect: "https://ghumnenp.vercel.app/auth/confirm",
  emailFlowReviewed: true,
  passwordPolicy: {
    minLength: 12,
    requiredCharacters: [{ label: "a digit", characters: "0123456789" }],
  },
});
