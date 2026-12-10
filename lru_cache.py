"""
LRU Cache  -  DSA Research Project #4
Author: Aydan Bayramova

An LRU (Least Recently Used) cache keeps a fixed number of items.
When it is full and a new item arrives, it throws away the item that
was used the longest time ago.

Idea: hash map + doubly linked list
  * the dict maps   key -> node        (find any item in O(1))
  * the list keeps nodes ordered by recency:
        head <-> most recent <-> ... <-> least recent <-> tail
    moving / removing a node only changes 4 pointers   (O(1))

AI-use note (course rule): this implementation was written with AI
assistance (Claude) and is marked "# AI-assisted" below. I reviewed,
ran and tested it, and I can explain every line.
"""


# AI-assisted
class Node:
    """One cache entry: a key, its value and links to both neighbours."""

    __slots__ = ("key", "value", "prev", "next")  # saves memory per node

    def __init__(self, key=None, value=None):
        self.key = key
        self.value = value
        self.prev = None  # neighbour on the "more recent" side
        self.next = None  # neighbour on the "less recent" side


# AI-assisted
class LRUCache:
    """Fixed-size cache with O(1) get and put."""

    def __init__(self, capacity):
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self.capacity = capacity
        self.map = {}  # key -> Node

        # Two sentinel (dummy) nodes, so we never have to check for None.
        self.head = Node()  # head.next = most recently used
        self.tail = Node()  # tail.prev = least recently used
        self.head.next = self.tail
        self.tail.prev = self.head

        # Statistics for the demo
        self.hits = 0
        self.misses = 0
        self.evictions = 0

    # ---------- private helpers: each one changes a fixed number of pointers

    def _remove(self, node):
        """Unlink a node from the list in O(1)."""
        node.prev.next = node.next
        node.next.prev = node.prev

    def _add_front(self, node):
        """Insert a node right after head (= most recently used) in O(1)."""
        node.prev = self.head
        node.next = self.head.next
        self.head.next.prev = node
        self.head.next = node

    # ---------- public operations

    def get(self, key):
        """Return the value for key, or None on a miss."""
        node = self.map.get(key)  # O(1) average: dict lookup
        if node is None:
            self.misses += 1
            return None
        self.hits += 1
        self._remove(node)  # it was just used, so ...
        self._add_front(node)  # ... move it to the front
        return node.value

    def put(self, key, value):
        """Insert or update key. Returns the evicted key, or None."""
        node = self.map.get(key)
        if node is not None:  # key already cached: update + refresh
            node.value = value
            self._remove(node)
            self._add_front(node)
            return None

        evicted = None
        if len(self.map) == self.capacity:  # full: drop the LRU item
            lru = self.tail.prev  # no search needed, it is at the end
            self._remove(lru)
            del self.map[lru.key]
            self.evictions += 1
            evicted = lru.key

        node = Node(key, value)
        self.map[key] = node
        self._add_front(node)
        return evicted

    def keys(self):
        """Keys from most recently used to least recently used."""
        result = []
        node = self.head.next
        while node is not self.tail:
            result.append(node.key)
            node = node.next
        return result

    def __len__(self):
        return len(self.map)


# AI-assisted
def request_page(cache, page):
    """Simulate a browser: look in the cache first, 'download' on a miss."""
    if cache.get(page) is not None:
        return "HIT", None
    content = "<html>" + page + "</html>"  # pretend network download
    evicted = cache.put(page, content)
    return "MISS", evicted


# AI-assisted
def main():
    cache = LRUCache(3)
    requests = ["A", "B", "C", "A", "D", "B", "A", "E"]

    print("Capacity:", cache.capacity)
    print("Requests:", " ".join(requests))
    print()
    print(f"{'step':<5}{'page':<6}{'result':<8}{'evicted':<9}cache (MRU -> LRU)")
    for step, page in enumerate(requests, start=1):
        result, evicted = request_page(cache, page)
        print(f"{step:<5}{page:<6}{result:<8}{evicted or '-':<9}{cache.keys()}")

    total = cache.hits + cache.misses
    print()
    print(f"hits={cache.hits}  misses={cache.misses}  "
          f"evictions={cache.evictions}  hit rate={cache.hits / total:.0%}")


if __name__ == "__main__":
    main()
