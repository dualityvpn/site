import Image from 'next/image';
import Card from '@/ui/Card/Card';
import styles from './ImageCard.module.scss';
import clsx from 'clsx';

interface ImageCardProps {
  imgSrc: string;
  className?: string;
}

const ImageCard = ({ imgSrc, className }: ImageCardProps) => {
  return (
    <Card
      theme={'white'}
      className={clsx(styles.card, className)}
    >
      <Image
        src={imgSrc}
        alt={''}
        fill
        style={{ objectFit: 'cover', objectPosition: 'bottom center', borderRadius: '20px' }}
      />
    </Card>
  );
};

export default ImageCard;
