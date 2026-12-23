import type * as THREE from 'three';
import type { Pose } from '@/components/macbook/laptop-scene';

/* O que um aparelho precisa saber fazer para servir de abertura
 * (AparelhoIntro3D): iPhone, Android e o monitor do Windows. Só tipos: quem
 * importa daqui não puxa o three para o bundle. */

export type Aparelho = {
  root: THREE.Group;
  screen: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  screenW: number;
  screenH: number;
};

export type CenaDeAparelho = {
  /** `aspecto` = altura / largura da janela de quem olha. */
  montar(aspecto: number): Aparelho;
  posar(m: Aparelho, p: number): void;
  solveFinalPose(m: Aparelho, alvoH: number, vh: number): Pose;
  heroPose(final: Pose): Pose;
  lerpFov(t: number): number;
  cameraT(p: number): number;
  brilhoTela(p: number): number;
  BOOT: [number, number];
  exposicao: number;
  tetoDeDefinicao: number;
};
