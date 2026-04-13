export interface GraphNode {
  id: string;
  name: string;
  type: string;
  color: string;
  val: number;
  description?: string;
}

export interface GraphLink {
  source: string;
  target: string;
  type: string;
  label: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}
