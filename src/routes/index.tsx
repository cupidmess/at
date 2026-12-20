import { createFileRoute, redirect } from "@tanstack/react-router";

// The site only serves the at. production (/at) and marketing (/at-marketing) pages.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/at", statusCode: 301 });
  },
});
