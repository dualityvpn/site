// The partner's own code and link in a kit text (lib/partners/kit.ts reads the kit; this runs in the cabinet).

/** A kit text with the partner's code and link in place of {code} and {link}. */
export const fillKitText = (template: string, code: string, link: string): string =>
  template.replaceAll('{code}', code).replaceAll('{link}', link);
