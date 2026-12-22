// Demo mode: the site runs on sample data and never calls the backend.
// It is on unless NEXT_PUBLIC_USE_BACKEND is "true". A separate switch keeps an old
// NEXT_PUBLIC_API_BASE_URL in the hosting settings from turning the backend on.
export const isDemo = process.env.NEXT_PUBLIC_USE_BACKEND !== "true";
