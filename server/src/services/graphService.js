
const buildGraph = (services, dependencies) => {
  const graph = {};

  const getId = (value) =>
    value?._id ? value._id.toString() : value.toString();

  services.forEach((service) => {
    graph[getId(service)] = [];
  });

  dependencies.forEach(({ source, target }) => {
    const from = getId(source);
    const to = getId(target);

    if (graph[from] && graph[to] && !graph[from].includes(to)) {
      graph[from].push(to);
    }
  });

  return graph;
};

const bfs = (graph, startNode) => {
  startNode = startNode.toString();

  const visited = new Set([startNode]);
  const queue = [startNode];
  const result = [];

  while (queue.length) {
    const current = queue.shift();
    result.push(current);

    for (const neighbor of graph[current] || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }

  return result;
};

const dfs = (graph, startNode) => {
  startNode = startNode.toString();

  const visited = new Set();
  const result = [];

  const visit = (node) => {
    if (visited.has(node)) return;

    visited.add(node);
    result.push(node);

    for (const neighbor of graph[node] || []) {
      visit(neighbor);
    }
  };

  visit(startNode);
  return result;
};

const hasCycle = (graph) => {
  const visited = new Set();
  const active = new Set();

  const visit = (node) => {
    if (active.has(node)) return true;
    if (visited.has(node)) return false;

    visited.add(node);
    active.add(node);

    for (const neighbor of graph[node] || []) {
      if (visit(neighbor)) return true;
    }

    active.delete(node);
    return false;
  };

  return Object.keys(graph).some(visit);
};

const shortestPath = (graph, startNode, endNode) => {
  startNode = startNode.toString();
  endNode = endNode.toString();

  const queue = [[startNode]];
  const visited = new Set([startNode]);

  while (queue.length) {
    const path = queue.shift();
    const current = path[path.length - 1];

    if (current === endNode) return path;

    for (const neighbor of graph[current] || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }

  return null;
};

const getNeighbors = (graph, node) => graph[node.toString()] || [];

module.exports = {
  buildGraph,
  bfs,
  dfs,
  hasCycle,
  shortestPath,
  getNeighbors
};
