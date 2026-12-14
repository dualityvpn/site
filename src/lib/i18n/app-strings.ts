// Server-only: the app strings of `duality-config` (the copy the iOS and Android apps show), as
// next-intl messages. A screen the site shares with the apps (the "Enter a code" field) reads
// them from here instead of keeping its own copy. `duality-config` reads its JSON via node:fs,
// so this runs where the messages are loaded (i18n/request.ts), never in the browser.
import { locales as appLocales, string, strings } from 'duality-config';
import { defaultLocale } from '@/i18n/locales';

type MessageTree = { [key: string]: string | MessageTree };

// The runtime placeholders of the app strings the site shows, by the names duality-config
// declares; each becomes the next-intl argument of the same name.
const RUNTIME_PARAMETERS: Readonly<Record<string, readonly string[]>> = {
  'Code.Voucher.Redeemed': ['plan', 'date'],
};

// An apostrophe is ICU's quote character: doubled, it is shown as written.
const icuLiteral = (text: string) => text.replaceAll("'", "''");

/**
 * Every app string under `namespace` (`Code` -> `Code.Title`, `Code.Error.NotFound`, ...) as a
 * message tree (`{ Title, Error: { NotFound } }`). A site locale the apps do not have reads English.
 */
export function appStringMessages(namespace: string, locale: string): MessageTree {
  const source = appLocales().includes(locale) ? locale : defaultLocale;
  const tree: MessageTree = {};
  for (const key of Object.keys(strings(source)).filter((k) => k.startsWith(`${namespace}.`))) {
    const names = RUNTIME_PARAMETERS[key] ?? [];
    const text = string(key, source, Object.fromEntries(names.map((name) => [name, `{${name}}`])));
    const path = key.split('.').slice(1);
    const leaf = path.pop() as string;
    let node = tree;
    for (const part of path) {
      node = (node[part] ??= {}) as MessageTree;
    }
    node[leaf] = icuLiteral(text);
  }
  return tree;
}
