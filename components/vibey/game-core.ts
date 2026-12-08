/** 미니게임 규칙에서 함께 쓰는 값. React 없이도 돌아간다 */

/** 미니게임 캔버스의 논리 크기. 화면에서는 너비에 맞춰 늘어난다 */
export const GAME_W = 240;
export const GAME_H = 360;

export type GameInput = {
  /** 포인터가 가리키는 x (논리 좌표). 키보드로 움직이면 null */
  pointerX: number | null;
  left: boolean;
  right: boolean;
  /** 지난 프레임 이후 클릭·터치·스페이스를 눌렀는지 */
  press: boolean;
  /** 그때 누른 자리 (논리 좌표). 키보드면 null */
  pressAt: { x: number; y: number } | null;
  /** 지난 프레임 이후 누른 숫자 키 1~9 */
  digit: number | null;
};

/** 다음 이동 목표로 부드럽게 다가가는 x 좌표 계산 */
export function steer(
  x: number,
  input: GameInput,
  dt: number,
  speed = 4.2,
): number {
  if (input.pointerX !== null)
    return x + (input.pointerX - x) * Math.min(1, 0.22 * dt);
  if (input.left) return x - speed * dt;
  if (input.right) return x + speed * dt;
  return x;
}
