export const navigation = [
  { label: "Home", href: "/" },
  { label: "Stay", href: "/stay" },
  { label: "Experiences", href: "/experiences" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
] as const;
// Footer-only links: pages kept out of the main menu.
export const footerNavigation = [
  ...navigation,
  { label: "Routes", href: "/routes" },
  { label: "Field guide", href: "/field-guide" },
] as const;
// Front-desk tools, linked quietly from the footer's bottom row (pages are noindex).
export const staffNavigation = [
  { label: "Visitor log", href: "/visitor" },
  { label: "Bill", href: "/bill" },
] as const;
export const legalNavigation = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
] as const;
