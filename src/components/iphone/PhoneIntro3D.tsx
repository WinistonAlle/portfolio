'use client';

/* Um arquivo por aparelho, para cada pessoa baixar só o dela. */

import AparelhoIntro3D, { type AparelhoIntroProps } from './AparelhoIntro3D';
import { cenaAndroid, cenaIphone } from './phone-scene';

export default function PhoneIntro3D({ android, ...props }: AparelhoIntroProps & { android?: boolean }) {
  return <AparelhoIntro3D {...props} cena={android ? cenaAndroid : cenaIphone} />;
}
