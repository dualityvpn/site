import { ComponentProps } from 'react';
import clsx from 'clsx';
import css from './GreyCardText.module.scss';

type GreyCardTextProps = ComponentProps<'p'>;

const GreyCardText = ({ children, className }: GreyCardTextProps) => {
  return <p className={clsx(css.text, className)}>{children}</p>;
};

export default GreyCardText;
