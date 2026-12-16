---
id: tree-traversal
title: Walk through a binary tree: in-order, pre-order, post-order and by level
level: medium
java: all versions
---

## Short answer

Depth-first goes down first, usually with recursion. In-order is left, node, right, and gives a search tree in sorted order. Pre-order visits the node first, post-order last. By level, breadth-first, you use a queue. All are O(n).

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class TreeTraversal {
    record Node(int value, Node left, Node right) { Node(int value) { this(value, null, null); } }

    static void inOrder(Node n, List<Integer> out)   { if (n == null) return; inOrder(n.left(), out); out.add(n.value()); inOrder(n.right(), out); }
    static void preOrder(Node n, List<Integer> out)  { if (n == null) return; out.add(n.value()); preOrder(n.left(), out); preOrder(n.right(), out); }
    static void postOrder(Node n, List<Integer> out) { if (n == null) return; postOrder(n.left(), out); postOrder(n.right(), out); out.add(n.value()); }

    static List<List<Integer>> levels(Node root) {
        List<List<Integer>> result = new ArrayList<>();
        Deque<Node> queue = new ArrayDeque<>();
        if (root != null) queue.add(root);
        while (!queue.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int i = queue.size(); i > 0; i--) {                  // exactly one level
                Node n = queue.remove();
                level.add(n.value());
                if (n.left() != null) queue.add(n.left());
                if (n.right() != null) queue.add(n.right());
            }
            result.add(level);
        }
        return result;
    }
    static List<Integer> inOrderIterative(Node n) {                   // without recursion
        List<Integer> out = new ArrayList<>();
        Deque<Node> stack = new ArrayDeque<>();
        while (n != null || !stack.isEmpty()) {
            while (n != null) { stack.push(n); n = n.left(); }
            n = stack.pop(); out.add(n.value()); n = n.right();
        }
        return out;
    }
    static int height(Node n) { return n == null ? 0 : 1 + Math.max(height(n.left()), height(n.right())); }

    public static void main(String[] args) {
        Node root = new Node(4, new Node(2, new Node(1), new Node(3)), new Node(6, new Node(5), null));
        List<Integer> in = new ArrayList<>(), pre = new ArrayList<>(), post = new ArrayList<>();
        inOrder(root, in); preOrder(root, pre); postOrder(root, post);
        System.out.println(in + " " + pre + " " + post);
        System.out.println(levels(root) + " height " + height(root) + " " + in.equals(inOrderIterative(root)));
    }
}
```

```output
[1, 2, 3, 4, 5, 6] [4, 2, 1, 3, 6, 5] [1, 3, 2, 5, 6, 4]
[[4], [2, 6], [1, 3, 5]] height 3 true
```

| Order | Good for |
|---|---|
| In-order | Sorted output of a search tree |
| Pre-order | Copying or saving a tree |
| Post-order | Deleting, or calculating from the bottom up, such as folder sizes |
| By level | Shortest path, views from the side |

**Memory:** depth-first needs as much as the tree is high, breadth-first as much as it is wide.

**The left view** of a tree is the first element of each level, the **right view** the last.

</details>

## Likely follow-ups

- **When can the recursion overflow?** If the tree is like a long list, with some ten thousand levels. Then use your own stack.
- **How do you print a level in zigzag?** Add to the end and to the front alternately.

## Common trap

Taking `queue.size()` in the loop condition. The size changes while you're adding.
