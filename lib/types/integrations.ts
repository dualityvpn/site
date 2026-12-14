/** The two forms the site delivers: the contact form and the abuse report form. */
export type FormName = 'contact' | 'abuse';

export type AbuseFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  organization: string;
  organizationRegistrationNumber: string;
  country: 'USA' | 'Canada' | 'UK' | 'Germany';
  companyPhoneNumber: string;
  mobilePhoneNumber: string;
  message: string;
  publicKey: string;
};

export type ContactFormValues = {
  name: string;
  email: string;
  message: string;
};

export type FormValuesByName = {
  contact: ContactFormValues;
  abuse: AbuseFormValues;
};

export type FormValues = FormValuesByName[FormName];

/** What a delivery channel receives besides the form: the visitor's request headers. */
export type FormContext = { userAgent: string; referer: string };

/** The outcome of a delivery: a key of FormStatus in i18n/messages.json. */
export type SendFormStatus = 'delivered' | 'notConfigured' | 'failed';

export type SendFormResult = {
  success: boolean;
  message: SendFormStatus;
};
