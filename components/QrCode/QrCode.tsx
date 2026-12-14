'use client';

import { useMemo } from 'react';
import qrcode from 'qrcode-generator';
import styles from './QrCode.module.scss';

type QrCodeProps = {
  value: string;
  label: string;
};

const SIZE = 220;

export default function QrCode({ value, label }: QrCodeProps) {
  const { path, count } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(value);
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        if (qr.isDark(row, col)) d += `M${col} ${row}h1v1h-1z`;
      }
    }
    return { path: d, count: n };
  }, [value]);

  const quiet = 4;
  const box = count + quiet * 2;

  return (
    <svg
      className={styles.qr}
      role="img"
      aria-label={label}
      width={SIZE}
      height={SIZE}
      viewBox={`${-quiet} ${-quiet} ${box} ${box}`}
      shapeRendering="crispEdges"
    >
      <rect
        x={-quiet}
        y={-quiet}
        width={box}
        height={box}
        fill="#fff"
      />
      <path
        d={path}
        fill="#000"
      />
    </svg>
  );
}
