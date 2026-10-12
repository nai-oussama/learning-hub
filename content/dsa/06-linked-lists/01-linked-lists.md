---
title: Linked Lists
minutes: 30
---

An array keeps its elements side by side. A **linked list** scatters them anywhere in memory and connects them with **pointers**: each node stores a value and the address of the next node. That one change flips which operations are cheap.

## Nodes and pointers

```text
head
 │
 ▼
[ 3 | •]──►[ 7 | •]──►[ 1 | •]──►[ 9 | ∅]
 value next
```

The list is just a pointer to the first node (the **head**). The last node points to nothing (`null`, `None`, `nullptr`).

:::code
```python
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# Build 3 -> 7 -> 1 -> 9
head = ListNode(3, ListNode(7, ListNode(1, ListNode(9))))

node = head
while node:                 # traverse: follow next until it's None
    print(node.val, end=" ")
    node = node.next
print()                     # 3 7 1 9
```
```c
#include <stdio.h>
#include <stdlib.h>

typedef struct ListNode {
    int val;
    struct ListNode *next;
} ListNode;

ListNode *new_node(int val, ListNode *next) {
    ListNode *n = malloc(sizeof(ListNode));
    n->val = val;
    n->next = next;
    return n;
}

void free_list(ListNode *head) {
    while (head) {
        ListNode *next = head->next;   /* save it before freeing the node */
        free(head);
        head = next;
    }
}

int main(void) {
    ListNode *head = new_node(3, new_node(7, new_node(1, new_node(9, NULL))));
    for (ListNode *n = head; n; n = n->next) printf("%d ", n->val);
    printf("\n");                      /* 3 7 1 9 */
    free_list(head);
    return 0;
}
```
```cpp
#include <iostream>

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v, ListNode* n = nullptr) : val(v), next(n) {}
};

int main() {
    ListNode* head = new ListNode(3, new ListNode(7, new ListNode(1, new ListNode(9))));
    for (ListNode* n = head; n; n = n->next) std::cout << n->val << " ";
    std::cout << "\n";                 // 3 7 1 9
    while (head) { ListNode* next = head->next; delete head; head = next; }
}
```
```java
public class Main {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val, ListNode next) { this.val = val; this.next = next; }
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(3, new ListNode(7, new ListNode(1, new ListNode(9, null))));
        for (ListNode n = head; n != null; n = n.next) System.out.print(n.val + " ");
        System.out.println();          // 3 7 1 9
    }
}
```
```javascript
class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

const head = new ListNode(3, new ListNode(7, new ListNode(1, new ListNode(9))));
const out = [];
for (let n = head; n; n = n.next) out.push(n.val);
console.log(out.join(" "));   // 3 7 1 9
```
:::

## Inserting and deleting

Once you have a pointer to a node, inserting after it or removing the node after it is **$O(1)$**: just rewire two pointers. Nothing shifts.

```text
insert 5 after the 7:
[3]──►[7]──►[1]          new.next = seven.next
       │                  seven.next = new
       └──►[5]──►[1]

delete the node after 3:
[3]──►[7]──►[1]          three.next = three.next.next
 └──────────►[1]          (in C/C++, also free the removed node)
```

**Order matters:** set `new.next` *before* overwriting `seven.next`, or you lose the rest of the list.

```playground Insert, delete, find
class ListNode:
    def __init__(self, val, next=None):
        self.val, self.next = val, next

def to_list(head):
    out = []
    while head:
        out.append(head.val); head = head.next
    return out

def insert_after(node, val):
    node.next = ListNode(val, node.next)       # O(1)

def delete_after(node):
    if node.next:
        node.next = node.next.next             # O(1)

def find(head, val):                           # O(n): must walk from the head
    while head and head.val != val:
        head = head.next
    return head

head = ListNode(3, ListNode(7, ListNode(1)))
insert_after(find(head, 7), 5)
print(to_list(head))        # [3, 7, 5, 1]
delete_after(head)
print(to_list(head))        # [3, 5, 1]
head = ListNode(0, head)    # insert at the front: O(1)
print(to_list(head))        # [0, 3, 5, 1]
```

## Arrays vs linked lists

| Operation | Dynamic array | Singly linked list |
|---|---|---|
| Access the `i`th element | $O(1)$ | $O(n)$: walk from the head |
| Insert/delete at the front | $O(n)$ | $O(1)$ |
| Insert/delete after a known node | $O(n)$ | $O(1)$ |
| Append at the end | $O(1)$ amortized | $O(1)$ if you keep a `tail` pointer, else $O(n)$ |
| Memory per element | Just the value | Value + a pointer, plus allocation overhead |
| Cache friendliness | Excellent | Poor: nodes are scattered |

In practice, arrays win most of the time because of the cache. Linked lists shine when you need constant-time splicing at known positions: LRU caches, free lists in memory allocators, the queue inside a scheduler, and as building blocks of hash table chains and graphs.

## Linked lists in standard libraries

| Language | Built-in | Notes |
|---|---|---|
| Python | none (use `collections.deque` for queues) | Interview problems define `ListNode` themselves |
| C | none | You write the struct, as above |
| C++ | `std::list` (doubly), `std::forward_list` (singly) | Iterators let you splice in $O(1)$ |
| Java | `LinkedList` (doubly) | Also implements `Deque` |
| JavaScript | none | Define a class |

Interview problems almost always give you a bare `ListNode` and expect you to manipulate pointers yourself. That's what the next lesson practises.

```quiz
? What's the cost of accessing the 1000th element of a linked list?
- O(1)
+ O(n): you must follow 999 next pointers
- O(log n)
> There's no address arithmetic; you walk from the head.

? When inserting `new` after `node`, which assignment must come first?
+ new.next = node.next
- node.next = new
- Either order works
> If you overwrite node.next first, you lose the rest of the list.

? Why are arrays usually faster than linked lists for iteration in practice?
- Arrays use less memory per element only in Python
+ Array elements are contiguous, so the CPU cache loads neighbours together
- Linked lists can't be iterated with a loop
> Scattered nodes cause cache misses on almost every step.
```
