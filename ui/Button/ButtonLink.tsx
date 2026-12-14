import { ComponentProps } from 'react';
import clsx from 'clsx';
import { Link } from '@/i18n/routing';
import { buttonClassName, type ButtonStyleProps } from './Button';
import styles from './Button.module.scss';

type ButtonLinkProps = ComponentProps<typeof Link> & ButtonStyleProps;

/**
 * A link that looks like a `Button`, for a call to action that navigates. The address keeps the
 * page's locale (`/download` → `/ru/download`), and there is no button inside a link.
 */
export default function ButtonLink({ theme, size, fullwidth, className, ...rest }: ButtonLinkProps) {
  return (
    <Link
      className={clsx(styles.link, buttonClassName({ theme, size, fullwidth, className }))}
      {...rest}
    />
  );
}
