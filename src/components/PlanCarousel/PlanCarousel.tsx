'use client';

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import type { EmblaOptionsType } from 'embla-carousel';
import styles from './PlanCarousel.module.scss';
import Card from '@/ui/Card/Card';
import Button from '@/ui/Button/Button';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export type Plan = {
  id: 'free' | 'basic' | 'premium';
  title: string;
  subtitle: string;
  priceLabel: string; // e.g. '$0/month'
  cta: string; // e.g. 'Start for free' or 'Buy Now'
  theme: 'black' | 'white' | 'gray';
  points: string[];
};

type Props = {
  plans: Plan[];
};

const options: EmblaOptionsType = {
  align: 'center',
  containScroll: 'trimSnaps',
  loop: false,
  dragFree: false,
};

export default function PlanCarousel({ plans }: Props) {
  const tCommon = useTranslations('Common');
  const [emblaRef, emblaApi] = useEmblaCarousel(options);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect]);

  return (
    <div className={styles.root}>
      <div
        className={styles.viewport}
        ref={emblaRef}
      >
        <div className={styles.container}>
          {plans.map((p, index) => (
            <div
              className={styles.slide}
              key={p.id}
            >
              <Card
                theme={p.theme}
                className={styles.card}
              >
                <h3 className={styles.title}>{p.title}</h3>
                <p className={styles.subtitle}>{p.subtitle}</p>
                <ul className={styles.list}>
                  {p.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <Link
                  className={styles.cta}
                  href={'/profile/plans'}
                >
                  <Button
                    theme={index === 0 ? 'white' : 'black'}
                    className={styles.cta}
                  >
                    {p.cta} - {p.priceLabel}
                  </Button>
                </Link>
              </Card>
            </div>
          ))}
        </div>
      </div>

      {/* Dots */}
      <div className={styles.dots}>
        {scrollSnaps.map((_, i) => (
          <button
            key={i}
            aria-label={tCommon('goToSlide', { number: i + 1 })}
            className={i === selectedIndex ? styles.dotActive : styles.dot}
            onClick={() => emblaApi?.scrollTo(i)}
          />
        ))}
      </div>
    </div>
  );
}
