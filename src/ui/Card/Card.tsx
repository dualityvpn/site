import React from 'react';
import clsx from 'clsx';
import styles from './Card.module.scss';

interface CardProps {
  theme: 'black' | 'white' | 'gray';
  children?: React.ReactNode;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const Card = ({ theme, children, className, onMouseEnter, onMouseLeave }: CardProps) => {
  return (
    <div
      className={clsx(styles.card, styles[theme], className)}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </div>
  );
};

export default Card;
