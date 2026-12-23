'use client';

import AparelhoIntro3D, { type AparelhoIntroProps } from '@/components/iphone/AparelhoIntro3D';
import { cenaMonitor } from './monitor-scene';

export default function MonitorIntro3D(props: AparelhoIntroProps) {
  return <AparelhoIntro3D {...props} cena={cenaMonitor} />;
}
