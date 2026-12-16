---
id: linked-list-exercises
title: Reverse a linked list, find its middle and detect a cycle
level: medium
java: all versions
---

## Short answer

To reverse it, walk through and turn each `next` around, with three variables. For the middle and for cycles, use two pointers: one takes one step, the other two. When the fast one reaches the end, the slow one is in the middle. If they meet, there's a cycle.

<details>
<summary><strong>Deep dive</strong></summary>

```java
public class LinkedListExercises {
    static class Node { int value; Node next; Node(int value, Node next) { this.value = value; this.next = next; } }

    static Node of(int... values) { Node head = null; for (int i = values.length - 1; i >= 0; i--) head = new Node(values[i], head); return head; }
    static String show(Node n) { StringBuilder s = new StringBuilder(); for (; n != null; n = n.next) s.append(n.value).append(' '); return s.toString().trim(); }

    static Node reverse(Node head) {
        Node previous = null;
        while (head != null) { Node next = head.next; head.next = previous; previous = head; head = next; }
        return previous;
    }
    static Node middle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        return slow;
    }
    static boolean hasCycle(Node head) {
        for (Node slow = head, fast = head; fast != null && fast.next != null; ) {
            slow = slow.next; fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
    static Node removeFromEnd(Node head, int n) {
        Node before = new Node(0, head), first = before, second = before;       // an extra node in front
        for (int i = 0; i <= n; i++) first = first.next;                        // n + 1 steps ahead
        while (first != null) { first = first.next; second = second.next; }
        second.next = second.next.next;
        return before.next;
    }
    static Node merge(Node a, Node b) {
        if (a == null) return b;
        if (b == null) return a;
        if (a.value <= b.value) { a.next = merge(a.next, b); return a; }
        b.next = merge(a, b.next); return b;
    }

    public static void main(String[] args) {
        System.out.println(show(reverse(of(1, 2, 3, 4))) + " | " + middle(of(1, 2, 3, 4, 5)).value);
        Node loop = of(1, 2, 3); loop.next.next.next = loop.next;
        System.out.println(hasCycle(loop) + " " + hasCycle(of(1, 2, 3)));
        System.out.println(show(removeFromEnd(of(1, 2, 3, 4), 2)) + " | " + show(removeFromEnd(of(1), 1)) + "|");
        System.out.println(show(merge(of(1, 4, 6), of(2, 3, 9))));
    }
}
```

```output
4 3 2 1 | 3
true false
1 2 4 | |
1 2 3 4 6 9
```

All of them take O(n) time. Reversing and the two pointers need no extra memory. The recursive merge needs the stack.

**Where does the cycle begin?** After they meet, put one pointer back at the start and let both take single steps. They meet at the beginning of the cycle.

**The extra node in front** saves the special case "the first element is removed".

**Draw it** in an interview: three boxes with arrows. Most mistakes happen because `next` is overwritten before it has been remembered.

</details>

## Likely follow-ups

- **How do you check whether a list is a palindrome?** Find the middle, reverse the second half and compare.
- **How do you find out whether two lists meet?** Walk through both. At the end, continue each at the start of the other. They meet at the common node or both reach `null`.

## Common trap

Detecting a cycle with a set of *values*. Equal values aren't equal nodes.
