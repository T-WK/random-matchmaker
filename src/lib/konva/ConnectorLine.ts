export interface SceneConnectorNode {
  id: string;
  fromMatchId: string;
  toMatchId: string;
  points: number[];
  tone: 'neutral' | 'active' | 'secondary';
  hidden: boolean;
  dashed?: boolean;
}
