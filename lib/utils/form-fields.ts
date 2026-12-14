import type { FormName, FormValuesByName } from '@/lib/types/integrations';

// The fields of each form, in the order and with the labels a person reading the delivery sees.

const order: { [N in FormName]: readonly (keyof FormValuesByName[N])[] } = {
  contact: ['name', 'email', 'message'],
  abuse: [
    'firstName',
    'lastName',
    'email',
    'organization',
    'organizationRegistrationNumber',
    'country',
    'companyPhoneNumber',
    'mobilePhoneNumber',
    'message',
    'publicKey',
  ],
};

const labels: { [N in FormName]: Record<keyof FormValuesByName[N], string> } = {
  contact: {
    name: 'Name',
    email: 'Email',
    message: 'Message',
  },
  abuse: {
    firstName: 'First name',
    lastName: 'Last name',
    email: 'Email',
    organization: 'Organization',
    organizationRegistrationNumber: 'Org. registration #',
    country: 'Country',
    companyPhoneNumber: 'Company phone',
    mobilePhoneNumber: 'Mobile phone',
    message: 'Message',
    publicKey: 'Public PGP key',
  },
};

export type LabelledField<N extends FormName> = { key: keyof FormValuesByName[N]; label: string; value: string };

/** The filled-in fields of a submission, labelled, in form order; empty ones are left out. */
export function labelledFields<N extends FormName>(form: N, values: FormValuesByName[N]): LabelledField<N>[] {
  const formLabels: Record<keyof FormValuesByName[N], string> = labels[form];
  return order[form]
    .map((key) => ({ key, label: formLabels[key], value: String(values[key] ?? '').trim() }))
    .filter((field) => field.value !== '');
}
