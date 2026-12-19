// Local demonstration only; these are NOT verified Ghumne password settings.
// The application handler refuses every provider operation in mock mode.
export const recoveryMockConfiguration = JSON.stringify({
  status: "mock",
  projectRef: "enyfguwoqhcprqeuhain",
  recoveryRedirect: "https://ghumnenp.vercel.app/reset-password",
  emailFlowReviewed: true,
  passwordPolicy: {
    minLength: 12,
    requiredCharacters: [{ label: "a digit", characters: "0123456789" }],
  },
});
