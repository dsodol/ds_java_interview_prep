---
id: bst-exercises
title: Work with a binary search tree: insert, delete, check, common ancestor
level: medium
java: all versions
---

## Short answer

In a search tree, everything on the left is smaller and everything on the right is larger. Search, insert and delete take O(log n) if it's balanced, O(n) if not. To check a tree, pass down the allowed range. Comparing only with the children isn't enough.

<details>
<summary><strong>Deep dive</strong></summary>

```java
import java.util.*;

public class BstExercises {
    static class Node { int value; Node left, right; Node(int value) { this.value = value; } }

    static Node insert(Node n, int x) {
        if (n == null) return new Node(x);
        if (x < n.value) n.left = insert(n.left, x); else if (x > n.value) n.right = insert(n.right, x);
        return n;
    }
    static Node delete(Node n, int x) {
        if (n == null) return null;
        if (x < n.value) n.left = delete(n.left, x);
        else if (x > n.value) n.right = delete(n.right, x);
        else if (n.left == null) return n.right;                      // none or one child
        else if (n.right == null) return n.left;
        else {                                                        // two: take the smallest on the right
            Node next = n.right; while (next.left != null) next = next.left;
            n.value = next.value;
            n.right = delete(n.right, next.value);
        }
        return n;
    }
    static boolean valid(Node n, long low, long high) {
        return n == null || low < n.value && n.value < high && valid(n.left, low, n.value) && valid(n.right, n.value, high);
    }
    static int commonAncestor(Node n, int a, int b) {
        while (true) {
            if (a < n.value && b < n.value) n = n.left;
            else if (a > n.value && b > n.value) n = n.right;
            else return n.value;                                      // here the paths part
        }
    }
    static void print(Node n, StringJoiner out) { if (n != null) { print(n.left, out); out.add("" + n.value); print(n.right, out); } }

    public static void main(String[] args) {
        Node root = null;
        for (int x : new int[] {50, 30, 70, 20, 40, 60, 80}) root = insert(root, x);
        System.out.println(valid(root, Long.MIN_VALUE, Long.MAX_VALUE) + " " + commonAncestor(root, 20, 40) + " " + commonAncestor(root, 20, 60));
        root = delete(root, 50);
        StringJoiner s = new StringJoiner(" "); print(root, s);
        System.out.println(s + " root " + root.value);

        Node wrong = new Node(50); wrong.left = new Node(30); wrong.left.right = new Node(60);    // 60 is left of 50
        System.out.println(valid(wrong, Long.MIN_VALUE, Long.MAX_VALUE));
    }
}
```

```output
true 30 50
20 30 40 60 70 80 root 60
false
```

**Why a range?** In the last example, 60 is larger than its parent 30, so it looks right. But it's in the left part of 50.

**Balanced trees:** if you insert sorted numbers, the tree becomes a list. Red-black trees and AVL trees prevent this by rotating. `TreeMap` is a red-black tree.

**The k-th smallest element:** walk in-order and stop at the k-th.

**The common ancestor in a normal binary tree:** search in both parts. The node where one is found on the left and the other on the right is the answer.

</details>

## Likely follow-ups

- **How do you check whether a tree is balanced?** Calculate the height from the bottom up, and return −1 as soon as two sides differ by more than one. O(n).
- **How do you mirror a tree?** Swap the left and right child of each node.

## Common trap

Using `int` limits for the check. `Integer.MAX_VALUE` itself can be in the tree. So use `long` or `null`.
