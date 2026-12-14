import React from 'react';
import styles from './Checkbox.module.scss';
import clsx from 'clsx';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id?: string;
  className?: string;
  children?: React.ReactNode;
}

const Checkbox = ({ id, children, className, ...props }: CheckboxProps) => {
  return (
    <label
      htmlFor={id}
      className={clsx(styles.wrapper, className)}
    >
      <input
        id={id}
        type="checkbox"
        className={styles.input}
        {...props}
      />
      <span className={styles.box} />
      {children}
    </label>
  );
};

export default Checkbox;
