
const graphService = require('../src/services/graphService');

describe('BlastRadius Graph Service', () => {
  const graph = {
    A: ['B'],
    B: ['C'],
    C: [],
    D: ['C']
  };

  test('should build a graph correctly', () => {
    const services = [
      { _id: 'A' },
      { _id: 'B' },
      { _id: 'C' }
    ];

    const dependencies = [
      { source: 'A', target: 'B' },
      { source: 'B', target: 'C' }
    ];

    expect(graphService.buildGraph(services, dependencies)).toEqual({
      A: ['B'],
      B: ['C'],
      C: []
    });
  });

  test('should perform BFS traversal', () => {
    expect(graphService.bfs(graph, 'A')).toEqual(['A', 'B', 'C']);
  });

  test('should perform DFS traversal', () => {
    expect(graphService.dfs(graph, 'A')).toEqual(['A', 'B', 'C']);
  });

  test('should detect a cycle', () => {
    const cyclicGraph = {
      A: ['B'],
      B: ['C'],
      C: ['A']
    };

    expect(graphService.hasCycle(cyclicGraph)).toBe(true);
  });

  test('should identify a graph without cycles', () => {
    expect(graphService.hasCycle(graph)).toBe(false);
  });

  test('should find the shortest path', () => {
    expect(graphService.shortestPath(graph, 'A', 'C')).toEqual([
      'A',
      'B',
      'C'
    ]);
  });

  test('should return null when no path exists', () => {
    expect(graphService.shortestPath(graph, 'C', 'A')).toBeNull();
  });

  test('should return neighboring services', () => {
    expect(graphService.getNeighbors(graph, 'A')).toEqual(['B']);
  });
});
