'use client';

import * as React from 'react';
import clsx from 'clsx';
import { ZodType } from 'zod';
import styles from './InputField.module.scss';

type BaseType = 'text' | 'email' | 'password';

export interface InputFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  type?: BaseType;
  /** Optional Zod schema; validated onBlur (and onChange if validateOnChange) */
  schema?: ZodType<string>;
  /** External error message (e.g., from RHF). Overrides internal validation msg. */
  error?: string;
  /** Additional value callback (besides native onChange) */
  onValueChange?: (value: string) => void;
  /** Validate with Zod on each change (default: only onBlur) */
  validateOnChange?: boolean;
  /** The small field of the account pages: a 13px grey label, a slimmer box. */
  compact?: boolean;
  className?: string;
}

const Eye = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    aria-hidden
    {...props}
  >
    <path
      d="M12 5c5.5 0 9.5 5 9.5 7s-4 7-9.5 7S2.5 14 2.5 12 6.5 5 12 5Zm0 3.5A3.5 3.5 0 1 0 15.5 12 3.5 3.5 0 0 0 12 8.5Z"
      fill="currentColor"
    />
  </svg>
);

const EyeOff = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    aria-hidden
    {...props}
  >
    <path
      d="M3 4.3 4.3 3l16.4 16.4L19.7 21l-2.6-2.6A11.6 11.6 0 0 1 12 19.5C6.5 19.5 2.5 14.5 2.5 12c0-1 .6-2.6 1.8-4.2l-1.3-1.5Zm18.5 7.7c0 .9-.6 2.5-1.7 4.1L17 13.3a3.5 3.5 0 0 0-4.3-4.3L9.1 5.4A11.6 11.6 0 0 1 12 4.5c5.5 0 9.5 5 9.5 7Z"
      fill="currentColor"
    />
  </svg>
);

const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  (
    {
      label,
      type = 'text',
      schema,
      error: errorProp,
      onValueChange,
      validateOnChange = false,
      compact = false,
      className,
      id,
      onChange, // external
      onBlur, // external
      value, // forwarded (controlled)
      defaultValue, // forwarded (uncontrolled)
      ...rest
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const [showPassword, setShowPassword] = React.useState(false);
    const [internalError, setInternalError] = React.useState<string | undefined>();

    const validate = React.useCallback(
      (v: string) => {
        if (!schema) return undefined;
        const res = schema.safeParse(v);
        return res.success ? undefined : (res.error.issues?.[0]?.message ?? 'Invalid value');
      },
      [schema],
    );

    const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
      const v = e.target.value;
      if (validateOnChange) setInternalError(validate(v));
      onValueChange?.(v);
      onChange?.(e); // call external last
    };

    const handleBlur: React.FocusEventHandler<HTMLInputElement> = (e) => {
      if (schema) setInternalError(validate(e.currentTarget.value));
      onBlur?.(e);
    };

    const finalError = errorProp ?? internalError;
    const isPassword = type === 'password';
    const actualType = isPassword ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className={clsx(styles.field, compact && styles.compact, className)}>
        {label ? (
          <label
            htmlFor={inputId}
            className={styles.label}
          >
            {label}
          </label>
        ) : null}

        <div className={clsx(styles.inputWrap, finalError && styles.invalid, className)}>
          <input
            id={inputId}
            ref={ref}
            type={actualType}
            className={styles.input}
            value={value} // works controlled
            defaultValue={defaultValue} // or uncontrolled
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={!!finalError}
            aria-describedby={finalError ? `${inputId}-error` : undefined}
            {...rest}
          />

          {isPassword && (
            <button
              type="button"
              className={styles.eye}
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </button>
          )}
        </div>

        {finalError ? (
          <div
            id={`${inputId}-error`}
            role="alert"
            className={styles.error}
          >
            {finalError}
          </div>
        ) : null}
      </div>
    );
  },
);

InputField.displayName = 'InputField';
export default InputField;
