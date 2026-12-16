---
id: graph-exercises
title: Find the shortest path in a graph
level: hard
java: all versions
---

## Short answer

If all steps are equally long, use breadth-first search with a queue. If they have different lengths, use Dijkstra with a `PriorityQueue`: always go on from the node with the shortest distance so far. It doesn't work with negative lengths.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class GraphExercises {
    record Edge(String to, int length) {}
    record Stop(String node, int distance) {}

    static Map<String, Integer> dijkstra(Map<String, List<Edge>> graph, String start) {
        Map<String, Integer> best = new TreeMap<>(Map.of(start, 0));
        PriorityQueue<Stop> queue = new PriorityQueue<>(Comparator.comparingInt(Stop::distance));
        queue.add(new Stop(start, 0));
        while (!queue.isEmpty()) {
            Stop s = queue.remove();
            if (s.distance() > best.get(s.node())) continue;                     // an old entry
            for (Edge e : graph.getOrDefault(s.node(), List.of())) {
                int d = s.distance() + e.length();
                if (d < best.getOrDefault(e.to(), Integer.MAX_VALUE)) { best.put(e.to(), d); queue.add(new Stop(e.to(), d)); }
            }
        }
        return best;
    }
    static int islands(char[][] map) {                                           // depth-first search on a grid
        int count = 0;
        for (int r = 0; r < map.length; r++)
            for (int c = 0; c < map[0].length; c++)
                if (map[r][c] == '#') { count++; sink(map, r, c); }
        return count;
    }
    static void sink(char[][] map, int r, int c) {
        if (r < 0 || c < 0 || r == map.length || c == map[0].length || map[r][c] != '#') return;
        map[r][c] = '.';                                                         // mark as visited
        sink(map, r + 1, c); sink(map, r - 1, c); sink(map, r, c + 1); sink(map, r, c - 1);
    }

    public static void main(String[] args) {
        Map<String, List<Edge>> graph = Map.of(
                "A", List.of(new Edge("B", 4), new Edge("C", 1)),
                "C", List.of(new Edge("B", 2), new Edge("D", 7)),
                "B", List.of(new Edge("D", 1)));
        System.out.println(dijkstra(graph, "A"));
        System.out.println(islands(new char[][] {"##..".toCharArray(), "...#".toCharArray(), "#..#".toCharArray()}));
    }
}
```

```output
{A=0, B=3, C=1, D=4}
3
```

| Question | Algorithm | Time |
|---|---|---|
| Shortest path, equal steps | Breadth-first | O(V + E) |
| Shortest path, different lengths | Dijkstra | O((V + E) log V) |
| With negative lengths | Bellman-Ford | O(V · E) |
| Is there a path? How many groups? | Depth-first or breadth-first | O(V + E) |
| Order with dependencies, such as courses | Topological sorting | O(V + E) |

V is the number of nodes, E the number of connections.

**How to store a graph:** as a map from each node to its neighbors. A matrix is only worth it if nearly all nodes are connected.

**Always mark visited nodes.** Otherwise the search runs in circles.

</details>

## Likely follow-ups

- **How do you return the path itself?** Remember for each node where you came from, and walk back from the end.
- **How do you find a cycle in a directed graph?** Depth-first with three colors: new, in progress, done. If you reach one in progress, there's a cycle.

## Common trap

Using depth-first search for the shortest path. It finds *a* path, not the shortest.
