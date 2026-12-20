import React, { ComponentProps } from 'react';
import styles from './Button.module.scss';
import clsx from 'clsx';

export type ButtonStyleProps = {
  theme?: 'black' | 'white';
  size?: 'xsmall' | 'small' | 'medium' | 'large';
  fullwidth?: boolean;
  className?: string;
};

type ButtonProps = ComponentProps<'button'> & ButtonStyleProps;

/** The classes of a button: shared by `Button` and by `ButtonLink`, a link that looks like one. */
export const buttonClassName = ({ theme = 'black', size, fullwidth, className }: ButtonStyleProps) =>
  clsx(styles.button, styles[theme], className, size && styles[size], fullwidth && styles.fullwidth);

const Button: React.FC<ButtonProps> = ({ theme, className, type = 'button', children, size, fullwidth, ...rest }) => {
  return (
    <button
      type={type}
      className={buttonClassName({ theme, size, fullwidth, className })}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
