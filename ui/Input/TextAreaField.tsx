import * as React from 'react';
import clsx from 'clsx';
import styles from './TextAreaField.module.scss';

export interface TextAreaFieldProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'children'> {
  label?: string;
  error?: string;
  className?: string;
}

const TextAreaField = React.forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  ({ label, error, className, id, onChange, onBlur, value, defaultValue, ...rest }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    return (
      <div className={clsx(styles.field, className)}>
        {label ? (
          <label
            htmlFor={inputId}
            className={styles.label}
          >
            {label}
          </label>
        ) : null}
        <div className={clsx(styles.inputWrap, error && styles.invalid, className)}>
          <textarea
            id={inputId}
            ref={ref}
            className={styles.textarea}
            value={value}
            defaultValue={defaultValue}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            {...rest}
          />
        </div>
        {error ? (
          <div
            id={`${inputId}-error`}
            role="alert"
            className={styles.error}
          >
            {error}
          </div>
        ) : null}
      </div>
    );
  },
);

TextAreaField.displayName = 'TextAreaField';
export default TextAreaField;
