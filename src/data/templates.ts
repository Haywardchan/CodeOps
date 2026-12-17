import type { PatternTemplate } from '../types/dsa';

export const TEMPLATES: PatternTemplate[] = [
  {
    id: 'hashmap-complement',
    category: 'arrays-hashing',
    title: 'One-Pass HashMap Complement Lookup',
    summary: 'Find matching pairs in O(n) by checking if (target - num) was already seen.',
    whenToUse: ['Unsorted array pair sum', 'Need exact indices in O(n) time'],
    pitfalls: ['Inserting into the map BEFORE checking complement (breaks when target == 2 * num)'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    fullCode: `def two_sum_pattern(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, num in enumerate(nums):
        need = target - num
        if need in seen:
            return [seen[need], i]
        seen[num] = i
    return []`,
    drillCodeWithPlaceholders: `def two_sum_pattern(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, num in enumerate(nums):
        need = ___1___
        if ___2___:
            return [seen[need], i]
        ___3___
    return []`,
    drillBlanks: [
      { token: '___1___', answer: 'target - num', hint: 'What value complements num to reach target?' },
      { token: '___2___', answer: 'need in seen', hint: 'Check O(1) membership in the dictionary.' },
      { token: '___3___', answer: 'seen[num] = i', hint: 'Store current value -> index after checking.' },
    ],
    verificationSnippet: `assert two_sum_pattern([2, 7, 11, 15], 9) == [0, 1]
assert two_sum_pattern([3, 3], 6) == [0, 1]`,
  },
  {
    id: 'freq-bucket-sort',
    category: 'arrays-hashing',
    title: 'Frequency Counter & Bucket Sort',
    summary: 'Count frequencies in O(n) and group items into buckets indexed by frequency for O(n) Top-K.',
    whenToUse: ['Top K frequent elements without O(n log n) sort', 'Grouping anagrams by count tuple'],
    pitfalls: ['Creating shared list references with [[]] * n instead of [[] for _ in range(n + 1)]'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    fullCode: `from collections import Counter

def top_k_bucket(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for val, freq in counts.items():
        buckets[freq].append(val)
    res = []
    for freq in range(len(buckets) - 1, 0, -1):
        for val in buckets[freq]:
            res.append(val)
            if len(res) == k:
                return res
    return res`,
    drillCodeWithPlaceholders: `from collections import Counter

def top_k_bucket(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    buckets = ___1___
    for val, freq in counts.items():
        buckets[freq].append(val)
    res = []
    for freq in range(___2___, 0, -1):
        for val in buckets[freq]:
            res.append(val)
            if len(res) == k:
                return res
    return res`,
    drillBlanks: [
      { token: '___1___', answer: '[[] for _ in range(len(nums) + 1)]', hint: 'List comprehension of empty lists sized len(nums) + 1.' },
      { token: '___2___', answer: 'len(buckets) - 1', hint: 'Start scanning from the highest possible frequency.' },
    ],
    verificationSnippet: `assert set(top_k_bucket([1, 1, 1, 2, 2, 3], 2)) == {1, 2}`,
  },
  {
    id: 'two-pointers-converge',
    category: 'two-pointers',
    title: 'Converging Two Pointers',
    summary: 'Start l=0, r=n-1 and move inward based on a sorted sum or greedy area comparison.',
    whenToUse: ['Sorted pair/triplet sum', 'Palindrome verification', 'Container with most water'],
    pitfalls: ['Forgetting to skip duplicate values when finding unique triplets'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    fullCode: `def two_sum_sorted(nums: list[int], target: int) -> list[int]:
    l, r = 0, len(nums) - 1
    while l < r:
        curr = nums[l] + nums[r]
        if curr == target:
            return [l, r]
        if curr < target:
            l += 1
        else:
            r -= 1
    return []`,
    drillCodeWithPlaceholders: `def two_sum_sorted(nums: list[int], target: int) -> list[int]:
    l, r = 0, len(nums) - 1
    while ___1___:
        curr = nums[l] + nums[r]
        if curr == target:
            return [l, r]
        if curr < target:
            ___2___
        else:
            ___3___
    return []`,
    drillBlanks: [
      { token: '___1___', answer: 'l < r', hint: 'Pointers must not cross or reuse the same element.' },
      { token: '___2___', answer: 'l += 1', hint: 'Sum is too small; advance the left pointer.' },
      { token: '___3___', answer: 'r -= 1', hint: 'Sum is too large; retreat the right pointer.' },
    ],
    verificationSnippet: `assert two_sum_sorted([1, 2, 4, 6, 10], 8) == [1, 3]`,
  },
  {
    id: 'sliding-window-variable',
    category: 'sliding-window',
    title: 'Variable-Size Shrinkable Sliding Window',
    summary: 'Expand r each iteration; shrink l in a while-loop while the window invariant is violated.',
    whenToUse: ['Longest substring without repeats', 'Longest repeating char replacement', 'Minimum window substring'],
    pitfalls: ['Updating best answer while the window is still invalid'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    fullCode: `def longest_unique_window(s: str) -> int:
    seen = set()
    l = 0
    best = 0
    for r, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[l])
            l += 1
        seen.add(ch)
        best = max(best, r - l + 1)
    return best`,
    drillCodeWithPlaceholders: `def longest_unique_window(s: str) -> int:
    seen = set()
    l = 0
    best = 0
    for r, ch in enumerate(s):
        while ___1___:
            seen.remove(s[l])
            ___2___
        seen.add(ch)
        best = max(best, ___3___)
    return best`,
    drillBlanks: [
      { token: '___1___', answer: 'ch in seen', hint: 'Shrink while the incoming character is already in the window.' },
      { token: '___2___', answer: 'l += 1', hint: 'Move the left edge forward.' },
      { token: '___3___', answer: 'r - l + 1', hint: 'Current inclusive window length.' },
    ],
    verificationSnippet: `assert longest_unique_window("abcabcbb") == 3
assert longest_unique_window("bbbbb") == 1`,
  },
  {
    id: 'sliding-window-fixed',
    category: 'sliding-window',
    title: 'Fixed-Size Sliding Window / Profit Tracker',
    summary: 'Track a fixed-length window or running minimum prefix as r sweeps left-to-right.',
    whenToUse: ['Fixed subarray size k averages/max', 'Single-pass best buy-low sell-high'],
    pitfalls: ['Forgetting to evict index r - k when window size exceeds k'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    fullCode: `def max_fixed_window_sum(nums: list[int], k: int) -> int:
    curr = 0
    best = float("-inf")
    for r, val in enumerate(nums):
        curr += val
        if r >= k:
            curr -= nums[r - k]
        if r >= k - 1:
            best = max(best, curr)
    return int(best)`,
    drillCodeWithPlaceholders: `def max_fixed_window_sum(nums: list[int], k: int) -> int:
    curr = 0
    best = float("-inf")
    for r, val in enumerate(nums):
        curr += val
        if r >= k:
            curr -= ___1___
        if r >= ___2___:
            best = max(best, curr)
    return int(best)`,
    drillBlanks: [
      { token: '___1___', answer: 'nums[r - k]', hint: 'Subtract the element that just fell off the left side.' },
      { token: '___2___', answer: 'k - 1', hint: 'First index where the window reaches full size k.' },
    ],
    verificationSnippet: `assert max_fixed_window_sum([2, 1, 5, 1, 3, 2], 3) == 9`,
  },
  {
    id: 'monotonic-stack',
    category: 'stack',
    title: 'Monotonic Decreasing Stack',
    summary: 'Pop waiting indices whenever a larger element arrives to resolve next-greater distances.',
    whenToUse: ['Daily Temperatures', 'Next Greater Element', 'Largest Rectangle in Histogram'],
    pitfalls: ['Storing values instead of indices when distance or width is needed'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    fullCode: `def next_greater_distance(temps: list[int]) -> list[int]:
    res = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            prev_i = stack.pop()
            res[prev_i] = i - prev_i
        stack.append(i)
    return res`,
    drillCodeWithPlaceholders: `def next_greater_distance(temps: list[int]) -> list[int]:
    res = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and ___1___:
            prev_i = stack.pop()
            res[prev_i] = ___2___
        ___3___
    return res`,
    drillBlanks: [
      { token: '___1___', answer: 'temps[stack[-1]] < t', hint: 'Pop while current temperature t is warmer than stack top.' },
      { token: '___2___', answer: 'i - prev_i', hint: 'Number of days waited.' },
      { token: '___3___', answer: 'stack.append(i)', hint: 'Push current index onto stack.' },
    ],
    verificationSnippet: `assert next_greater_distance([73, 74, 75, 71, 69, 72, 76, 73]) == [1, 1, 4, 2, 1, 1, 0, 0]`,
  },
  {
    id: 'monotonic-deque',
    category: 'stack',
    title: 'Monotonic Deque (Sliding Window Maximum)',
    summary: 'Keep a deque of indices in strictly decreasing value order and evict out-of-window heads.',
    whenToUse: ['Sliding window maximum/minimum in O(n)'],
    pitfalls: ['Popping from the wrong end (pop() removes smaller tails, popleft() removes expired heads)'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    fullCode: `from collections import deque

def sliding_max(nums: list[int], k: int) -> list[int]:
    dq = deque()
    res = []
    for r, val in enumerate(nums):
        while dq and nums[dq[-1]] <= val:
            dq.pop()
        dq.append(r)
        if dq[0] <= r - k:
            dq.popleft()
        if r >= k - 1:
            res.append(nums[dq[0]])
    return res`,
    drillCodeWithPlaceholders: `from collections import deque

def sliding_max(nums: list[int], k: int) -> list[int]:
    dq = deque()
    res = []
    for r, val in enumerate(nums):
        while dq and nums[dq[-1]] <= val:
            ___1___
        dq.append(r)
        if dq[0] <= ___2___:
            dq.popleft()
        if r >= k - 1:
            res.append(___3___)
    return res`,
    drillBlanks: [
      { token: '___1___', answer: 'dq.pop()', hint: 'Remove weaker elements from the back.' },
      { token: '___2___', answer: 'r - k', hint: 'Leftmost index outside the window of size k.' },
      { token: '___3___', answer: 'nums[dq[0]]', hint: 'Front of the deque holds the index of the window maximum.' },
    ],
    verificationSnippet: `assert sliding_max([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7]`,
  },
  {
    id: 'binary-search-exact',
    category: 'binary-search',
    title: 'Standard & Rotated Binary Search',
    summary: 'Narrow [l, r] using mid = (l + r) // 2 with clear half-discarding invariants.',
    whenToUse: ['Sorted array lookup', 'Rotated sorted array search'],
    pitfalls: ['Off-by-one while l <= r vs l < r'],
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    fullCode: `def binary_search(nums: list[int], target: int) -> int:
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = (l + r) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            l = mid + 1
        else:
            r = mid - 1
    return -1`,
    drillCodeWithPlaceholders: `def binary_search(nums: list[int], target: int) -> int:
    l, r = 0, len(nums) - 1
    while ___1___:
        mid = ___2___
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            l = mid + 1
        else:
            ___3___
    return -1`,
    drillBlanks: [
      { token: '___1___', answer: 'l <= r', hint: 'Inclusive bounds loop condition.' },
      { token: '___2___', answer: '(l + r) // 2', hint: 'Middle index.' },
      { token: '___3___', answer: 'r = mid - 1', hint: 'Discard the right half including mid.' },
    ],
    verificationSnippet: `assert binary_search([-1, 0, 3, 5, 9, 12], 9) == 4
assert binary_search([-1, 0, 3, 5, 9, 12], 2) == -1`,
  },
  {
    id: 'binary-search-answer',
    category: 'binary-search',
    title: 'Binary Search on Answer Space',
    summary: 'Search over [min_ans, max_ans] for the smallest k satisfying a monotonic feasible(k) predicate.',
    whenToUse: ['Koko eating bananas', 'Ship capacity within D days', 'Minimize max sub-problem'],
    pitfalls: ['Updating r = mid - 1 instead of r = mid when mid might be the answer'],
    timeComplexity: 'O(n log M)',
    spaceComplexity: 'O(1)',
    fullCode: `def min_feasible_speed(piles: list[int], h: int) -> int:
    l, r = 1, max(piles)
    while l < r:
        mid = (l + r) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            r = mid
        else:
            l = mid + 1
    return l`,
    drillCodeWithPlaceholders: `def min_feasible_speed(piles: list[int], h: int) -> int:
    l, r = 1, max(piles)
    while l < r:
        mid = (l + r) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if ___1___:
            ___2___
        else:
            l = mid + 1
    return l`,
    drillBlanks: [
      { token: '___1___', answer: 'hours <= h', hint: 'Is speed mid fast enough to finish within h hours?' },
      { token: '___2___', answer: 'r = mid', hint: 'mid is feasible, so keep it as a candidate upper bound.' },
    ],
    verificationSnippet: `assert min_feasible_speed([3, 6, 7, 11], 8) == 4`,
  },
  {
    id: 'linked-list-reverse',
    category: 'linked-list',
    title: 'Linked List In-Place Reversal',
    summary: 'Reverse pointers in O(1) space using prev, curr, and saved nxt.',
    whenToUse: ['Reverse Linked List', 'Reorder List second half', 'Palindrome Linked List'],
    pitfalls: ['Overwriting curr.next before saving nxt = curr.next'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    fullCode: `def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
    drillCodeWithPlaceholders: `def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = ___1___
        curr.next = ___2___
        prev = curr
        curr = ___3___
    return prev`,
    drillBlanks: [
      { token: '___1___', answer: 'curr.next', hint: 'Save the next node before breaking the link.' },
      { token: '___2___', answer: 'prev', hint: 'Point current node backward.' },
      { token: '___3___', answer: 'nxt', hint: 'Advance curr to the saved next node.' },
    ],
    verificationSnippet: `h = build_linked_list([1, 2, 3])
assert serialize_linked_list(reverse_list(h)) == [3, 2, 1]`,
  },
  {
    id: 'linked-list-fast-slow',
    category: 'linked-list',
    title: 'Fast & Slow Pointers + Dummy Head',
    summary: 'Detect cycles or locate the midpoint in one pass using slow (+1) and fast (+2).',
    whenToUse: ['Cycle detection', 'Find middle of list', 'Remove Nth node from end'],
    pitfalls: ['Checking fast.next without checking fast first'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    fullCode: `def has_cycle(head) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
    drillCodeWithPlaceholders: `def has_cycle(head) -> bool:
    slow = fast = head
    while ___1___:
        slow = slow.next
        fast = ___2___
        if ___3___:
            return True
    return False`,
    drillBlanks: [
      { token: '___1___', answer: 'fast and fast.next', hint: 'Ensure fast can safely jump two steps.' },
      { token: '___2___', answer: 'fast.next.next', hint: 'Advance fast by two nodes.' },
      { token: '___3___', answer: 'slow is fast', hint: 'Did slow and fast collide?' },
    ],
    verificationSnippet: `assert has_cycle(build_linked_list([3, 2, 0, -4], 1)) is True
assert has_cycle(build_linked_list([1, 2], -1)) is False`,
  },
  {
    id: 'tree-dfs',
    category: 'trees',
    title: 'Binary Tree Recursive DFS',
    summary: 'Handle base case (not node), recurse on left & right, and combine subtree results.',
    whenToUse: ['Max depth', 'Invert tree', 'Same/Subtree check', 'Max path sum'],
    pitfalls: ['Forgetting the None base case'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    fullCode: `def max_depth(root) -> int:
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,
    drillCodeWithPlaceholders: `def max_depth(root) -> int:
    if ___1___:
        return 0
    return 1 + max(___2___, ___3___)`,
    drillBlanks: [
      { token: '___1___', answer: 'not root', hint: 'Empty subtree base case.' },
      { token: '___2___', answer: 'max_depth(root.left)', hint: 'Depth of left subtree.' },
      { token: '___3___', answer: 'max_depth(root.right)', hint: 'Depth of right subtree.' },
    ],
    verificationSnippet: `assert max_depth(build_tree([3, 9, 20, None, None, 15, 7])) == 3`,
  },
  {
    id: 'tree-bfs',
    category: 'trees',
    title: 'Binary Tree Level-Order BFS',
    summary: 'Snapshot len(q) at the start of each level so nodes are grouped cleanly by depth.',
    whenToUse: ['Level order traversal', 'Right side view', 'Minimum depth'],
    pitfalls: ['Not snapshotting len(q) before popping the current level'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(w)',
    fullCode: `from collections import deque

def level_order(root) -> list[list[int]]:
    if not root:
        return []
    q = deque([root])
    res = []
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res`,
    drillCodeWithPlaceholders: `from collections import deque

def level_order(root) -> list[list[int]]:
    if not root:
        return []
    q = deque([root])
    res = []
    while q:
        level = []
        for _ in range(___1___):
            node = ___2___
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res`,
    drillBlanks: [
      { token: '___1___', answer: 'len(q)', hint: 'Snapshot the exact number of nodes in the current level.' },
      { token: '___2___', answer: 'q.popleft()', hint: 'Pop from the front of the FIFO queue.' },
    ],
    verificationSnippet: `assert level_order(build_tree([3, 9, 20, None, None, 15, 7])) == [[3], [9, 20], [15, 7]]`,
  },
  {
    id: 'trie-prefix-tree',
    category: 'tries',
    title: 'Trie (Prefix Tree) Class',
    summary: 'Walk char-by-char down a dictionary tree to insert, search exact words, or check prefixes.',
    whenToUse: ['Prefix autocomplete', 'Word dictionary with wildcards', 'Word Search II'],
    pitfalls: ['Returning True in search() without checking curr.end'],
    timeComplexity: 'O(L)',
    spaceComplexity: 'O(total chars)',
    fullCode: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                curr.children[ch] = TrieNode()
            curr = curr.children[ch]
        curr.end = True

    def search(self, word: str) -> bool:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return curr.end`,
    drillCodeWithPlaceholders: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                ___1___
            curr = curr.children[ch]
        ___2___

    def search(self, word: str) -> bool:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return ___3___`,
    drillBlanks: [
      { token: '___1___', answer: 'curr.children[ch] = TrieNode()', hint: 'Create child node for unseen character.' },
      { token: '___2___', answer: 'curr.end = True', hint: 'Mark the terminal node of the inserted word.' },
      { token: '___3___', answer: 'curr.end', hint: 'Exact search requires end-of-word marker.' },
    ],
    verificationSnippet: `t = Trie()
t.insert("apple")
assert t.search("apple") is True
assert t.search("app") is False`,
  },
  {
    id: 'heap-top-k',
    category: 'heap',
    title: 'Min-Heap Top-K & Two-Heaps Pattern',
    summary: 'Maintain a size-K min-heap so the smallest of the top K sits at heap[0].',
    whenToUse: ['Kth largest element', 'Streaming median', 'K closest points'],
    pitfalls: ['Python heapq is a min-heap; negate values for a max-heap'],
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    fullCode: `import heapq

def kth_largest(nums: list[int], k: int) -> int:
    heap = []
    for num in nums:
        heapq.heappush(heap, num)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
    drillCodeWithPlaceholders: `import heapq

def kth_largest(nums: list[int], k: int) -> int:
    heap = []
    for num in nums:
        ___1___
        if len(heap) > k:
            ___2___
    return ___3___`,
    drillBlanks: [
      { token: '___1___', answer: 'heapq.heappush(heap, num)', hint: 'Push num into the min-heap.' },
      { token: '___2___', answer: 'heapq.heappop(heap)', hint: 'Evict the smallest element when size exceeds k.' },
      { token: '___3___', answer: 'heap[0]', hint: 'Root of the size-k min-heap is the kth largest.' },
    ],
    verificationSnippet: `assert kth_largest([3, 2, 1, 5, 6, 4], 2) == 5`,
  },
  {
    id: 'backtracking-dfs',
    category: 'backtracking',
    title: 'Backtracking: Choose -> Explore -> Unchoose',
    summary: 'Build combinations/subsets incrementally and copy path[:] when recording valid leaves.',
    whenToUse: ['Subsets', 'Combination Sum', 'Permutations', 'Word Search'],
    pitfalls: ['Appending path instead of path.copy() (results mutate later!)'],
    timeComplexity: 'O(2^n) or O(n!)',
    spaceComplexity: 'O(n)',
    fullCode: `def subsets_pattern(nums: list[int]) -> list[list[int]]:
    res = []
    path = []

    def dfs(i: int) -> None:
        if i == len(nums):
            res.append(path.copy())
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)

    dfs(0)
    return res`,
    drillCodeWithPlaceholders: `def subsets_pattern(nums: list[int]) -> list[list[int]]:
    res = []
    path = []

    def dfs(i: int) -> None:
        if i == len(nums):
            res.append(___1___)
            return
        path.append(nums[i])
        dfs(i + 1)
        ___2___
        dfs(i + 1)

    dfs(0)
    return res`,
    drillBlanks: [
      { token: '___1___', answer: 'path.copy()', hint: 'Append a snapshot copy of path, not the mutable list reference.' },
      { token: '___2___', answer: 'path.pop()', hint: 'Undo the choice before exploring the skip branch.' },
    ],
    verificationSnippet: `assert len(subsets_pattern([1, 2, 3])) == 8`,
  },
  {
    id: 'graph-grid-bfs-dfs',
    category: 'graphs',
    title: 'Grid / Graph BFS & DFS Flood Fill',
    summary: 'Explore 4-directional neighbors within bounds, marking visited cells immediately.',
    whenToUse: ['Number of Islands', 'Rotting Oranges', 'Pacific Atlantic Water Flow'],
    pitfalls: ['Marking visited on pop() instead of push() in BFS (causes duplicate enqueues)'],
    timeComplexity: 'O(R · C)',
    spaceComplexity: 'O(R · C)',
    fullCode: `def count_islands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])
    islands = 0

    def dfs(r: int, c: int) -> None:
        if r < 0 or r >= rows or c < 0 or c >= cols or grid[r][c] != "1":
            return
        grid[r][c] = "0"
        dfs(r + 1, c)
        dfs(r - 1, c)
        dfs(r, c + 1)
        dfs(r, c - 1)

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                islands += 1
                dfs(r, c)
    return islands`,
    drillCodeWithPlaceholders: `def count_islands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])
    islands = 0

    def dfs(r: int, c: int) -> None:
        if r < 0 or r >= rows or c < 0 or c >= cols or ___1___:
            return
        ___2___
        dfs(r + 1, c)
        dfs(r - 1, c)
        dfs(r, c + 1)
        dfs(r, c - 1)

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                islands += 1
                dfs(r, c)
    return islands`,
    drillBlanks: [
      { token: '___1___', answer: 'grid[r][c] != "1"', hint: 'Stop if the cell is water or already visited.' },
      { token: '___2___', answer: 'grid[r][c] = "0"', hint: 'Mark current land cell as visited.' },
    ],
    verificationSnippet: `assert count_islands([["1","1","0"],["0","1","0"],["0","0","1"]]) == 2`,
  },
  {
    id: 'graph-cycle-dfs',
    category: 'graphs',
    title: '3-State Directed Graph Cycle DFS',
    summary: 'Distinguish unvisited (0), active on current path (1), and fully verified safe (2).',
    whenToUse: ['Course Schedule cycle check', 'Directed dependency validation'],
    pitfalls: ['Using a single visited set instead of tracking active recursion path vs completed nodes'],
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    fullCode: `def has_directed_cycle(n: int, edges: list[list[int]]) -> bool:
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
    state = [0] * n  # 0=unvisited, 1=visiting, 2=done

    def dfs(u: int) -> bool:
        if state[u] == 1:
            return True
        if state[u] == 2:
            return False
        state[u] = 1
        for v in adj[u]:
            if dfs(v):
                return True
        state[u] = 2
        return False

    return any(dfs(i) for i in range(n))`,
    drillCodeWithPlaceholders: `def has_directed_cycle(n: int, edges: list[list[int]]) -> bool:
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
    state = [0] * n

    def dfs(u: int) -> bool:
        if state[u] == 1:
            return ___1___
        if state[u] == 2:
            return False
        state[u] = 1
        for v in adj[u]:
            if dfs(v):
                return True
        ___2___
        return False

    return any(dfs(i) for i in range(n))`,
    drillBlanks: [
      { token: '___1___', answer: 'True', hint: 'Seeing a node currently on the active recursion stack means a cycle!' },
      { token: '___2___', answer: 'state[u] = 2', hint: 'Mark node u as completely explored and cycle-free.' },
    ],
    verificationSnippet: `assert has_directed_cycle(2, [[0, 1], [1, 0]]) is True
assert has_directed_cycle(2, [[0, 1]]) is False`,
  },
  {
    id: 'kahn-toposort',
    category: 'advanced-graphs',
    title: "Kahn's Topological Sort (Indegree BFS)",
    summary: 'Peel nodes with indegree 0 in a queue and decrement neighbors; cycle exists if ordered < n.',
    whenToUse: ['Course Schedule I & II', 'Alien Dictionary', 'Build order'],
    pitfalls: ['Reversing edge direction when counting indegree'],
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    fullCode: `from collections import deque

def topo_sort(n: int, edges: list[list[int]]) -> list[int]:
    adj = [[] for _ in range(n)]
    indegree = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indegree[v] += 1
    q = deque([i for i in range(n) if indegree[i] == 0])
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                q.append(v)
    return order if len(order) == n else []`,
    drillCodeWithPlaceholders: `from collections import deque

def topo_sort(n: int, edges: list[list[int]]) -> list[int]:
    adj = [[] for _ in range(n)]
    indegree = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indegree[v] += 1
    q = deque([i for i in range(n) if ___1___])
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indegree[v] -= 1
            if ___2___:
                q.append(v)
    return order if len(order) == n else []`,
    drillBlanks: [
      { token: '___1___', answer: 'indegree[i] == 0', hint: 'Only nodes with zero prerequisites can start.' },
      { token: '___2___', answer: 'indegree[v] == 0', hint: 'Enqueue neighbor once all its prerequisites are satisfied.' },
    ],
    verificationSnippet: `assert topo_sort(3, [[0, 1], [1, 2]]) == [0, 1, 2]`,
  },
  {
    id: 'dijkstra-shortest-path',
    category: 'advanced-graphs',
    title: "Dijkstra's Shortest Path (Min-Heap)",
    summary: 'Greedily settle the closest unvisited vertex using a (distance, node) min-heap.',
    whenToUse: ['Weighted non-negative shortest path', 'Network Delay Time'],
    pitfalls: ['Forgetting to skip stale heap entries when d > dist[u]'],
    timeComplexity: 'O(E log V)',
    spaceComplexity: 'O(V + E)',
    fullCode: `import heapq

def dijkstra(n: int, edges: list[tuple[int, int, int]], src: int) -> dict[int, int]:
    adj = {i: [] for i in range(1, n + 1)}
    for u, v, w in edges:
        adj[u].append((v, w))
    dist = {}
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if u in dist:
            continue
        dist[u] = d
        for v, w in adj[u]:
            if v not in dist:
                heapq.heappush(pq, (d + w, v))
    return dist`,
    drillCodeWithPlaceholders: `import heapq

def dijkstra(n: int, edges: list[tuple[int, int, int]], src: int) -> dict[int, int]:
    adj = {i: [] for i in range(1, n + 1)}
    for u, v, w in edges:
        adj[u].append((v, w))
    dist = {}
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if ___1___:
            continue
        dist[u] = d
        for v, w in adj[u]:
            if v not in dist:
                heapq.heappush(pq, (___2___, v))
    return dist`,
    drillBlanks: [
      { token: '___1___', answer: 'u in dist', hint: 'Skip if node u already has its finalized shortest distance.' },
      { token: '___2___', answer: 'd + w', hint: 'Relaxed cumulative path distance to neighbor v.' },
    ],
    verificationSnippet: `assert dijkstra(3, [(1, 2, 2), (2, 3, 3), (1, 3, 10)], 1) == {1: 0, 2: 2, 3: 5}`,
  },
  {
    id: 'union-find-dsu',
    category: 'union-find',
    title: 'Union-Find (Path Compression & Rank)',
    summary: 'Track disjoint sets with parent[] and rank[]; union returns False on cycle edges.',
    whenToUse: ['Connected components', 'Redundant Connection', 'Graph Valid Tree'],
    pitfalls: ['Forgetting path compression parent[x] = find(parent[x])'],
    timeComplexity: 'O(E · α(V))',
    spaceComplexity: 'O(V)',
    fullCode: `def count_components(n: int, edges: list[list[int]]) -> int:
    parent = list(range(n))
    rank = [1] * n

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: int, b: int) -> bool:
        ra, rb = find(a), find(b)
        if ra == rb:
            return False
        if rank[ra] < rank[rb]:
            ra, rb = rb, ra
        parent[rb] = ra
        rank[ra] += rank[rb]
        return True

    components = n
    for u, v in edges:
        if union(u, v):
            components -= 1
    return components`,
    drillCodeWithPlaceholders: `def count_components(n: int, edges: list[list[int]]) -> int:
    parent = list(range(n))
    rank = [1] * n

    def find(x: int) -> int:
        while parent[x] != x:
            ___1___
            x = parent[x]
        return x

    def union(a: int, b: int) -> bool:
        ra, rb = find(a), find(b)
        if ___2___:
            return False
        if rank[ra] < rank[rb]:
            ra, rb = rb, ra
        ___3___
        rank[ra] += rank[rb]
        return True

    components = n
    for u, v in edges:
        if union(u, v):
            components -= 1
    return components`,
    drillBlanks: [
      { token: '___1___', answer: 'parent[x] = parent[parent[x]]', hint: 'Path halving compression.' },
      { token: '___2___', answer: 'ra == rb', hint: 'Same root means already connected.' },
      { token: '___3___', answer: 'parent[rb] = ra', hint: 'Attach smaller tree root rb under ra.' },
    ],
    verificationSnippet: `assert count_components(5, [[0, 1], [1, 2], [3, 4]]) == 2`,
  },
  {
    id: 'dp-1d-tabulation',
    category: 'dp-1d',
    title: '1D Dynamic Programming (Bottom-Up)',
    summary: 'Compute dp[0..n] iteratively from base cases using the recurrence relation.',
    whenToUse: ['Climbing Stairs', 'House Robber', 'Coin Change', 'LIS'],
    pitfalls: ['Initializing dp with impossible values (e.g. 0 instead of inf for min-cost)'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    fullCode: `def rob_linear(nums: list[int]) -> int:
    prev2, prev1 = 0, 0
    for num in nums:
        curr = max(prev1, prev2 + num)
        prev2 = prev1
        prev1 = curr
    return prev1`,
    drillCodeWithPlaceholders: `def rob_linear(nums: list[int]) -> int:
    prev2, prev1 = 0, 0
    for num in nums:
        curr = max(___1___, ___2___)
        prev2 = prev1
        prev1 = curr
    return prev1`,
    drillBlanks: [
      { token: '___1___', answer: 'prev1', hint: 'Skip current house and keep previous best.' },
      { token: '___2___', answer: 'prev2 + num', hint: 'Rob current house plus best up to i - 2.' },
    ],
    verificationSnippet: `assert rob_linear([2, 7, 9, 3, 1]) == 12`,
  },
  {
    id: 'dp-2d-table',
    category: 'dp-2d',
    title: '2D Grid / Two-String DP Table',
    summary: 'Build an (m+1) x (n+1) table with padded boundary zeros so transitions never go out of bounds.',
    whenToUse: ['Longest Common Subsequence', 'Edit Distance', 'Unique Paths'],
    pitfalls: ['Using [[0] * n] * m which aliases every row to the same list!'],
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    fullCode: `def lcs(a: str, b: str) -> int:
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
    drillCodeWithPlaceholders: `def lcs(a: str, b: str) -> int:
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = ___1___
            else:
                dp[i][j] = ___2___
    return dp[m][n]`,
    drillBlanks: [
      { token: '___1___', answer: '1 + dp[i - 1][j - 1]', hint: 'Characters match: extend diagonal subproblem.' },
      { token: '___2___', answer: 'max(dp[i - 1][j], dp[i][j - 1])', hint: 'Characters differ: best of skipping a[i-1] or b[j-1].' },
    ],
    verificationSnippet: `assert lcs("abcde", "ace") == 3`,
  },
  {
    id: 'greedy-kadane',
    category: 'greedy',
    title: "Greedy Running Invariant (Kadane's)",
    summary: 'Reset negative running prefix to 0 (or max(num, curr + num)) to find best contiguous sum.',
    whenToUse: ['Maximum Subarray', 'Jump Game reachability'],
    pitfalls: ['Initializing best = 0 when all numbers in nums could be negative'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    fullCode: `def kadane(nums: list[int]) -> int:
    best = nums[0]
    curr = 0
    for num in nums:
        curr = max(num, curr + num)
        best = max(best, curr)
    return best`,
    drillCodeWithPlaceholders: `def kadane(nums: list[int]) -> int:
    best = nums[0]
    curr = 0
    for num in nums:
        curr = max(___1___, ___2___)
        best = max(best, curr)
    return best`,
    drillBlanks: [
      { token: '___1___', answer: 'num', hint: 'Start a fresh subarray at num if previous prefix was negative.' },
      { token: '___2___', answer: 'curr + num', hint: 'Extend the running subarray.' },
    ],
    verificationSnippet: `assert kadane([-2, 1, -3, 4, -1, 2, 1, -5, 4]) == 6`,
  },
  {
    id: 'intervals-merge',
    category: 'intervals-prefix',
    title: 'Sort & Merge Intervals',
    summary: 'Sort intervals by start time, then merge whenever curr[0] <= merged[-1][1].',
    whenToUse: ['Merge Intervals', 'Insert Interval', 'Non-overlapping Intervals'],
    pitfalls: ['Updating end without max(merged[-1][1], end) when one interval contains another'],
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    fullCode: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
    drillCodeWithPlaceholders: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if ___1___:
            merged[-1][1] = ___2___
        else:
            merged.append([start, end])
    return merged`,
    drillBlanks: [
      { token: '___1___', answer: 'start <= merged[-1][1]', hint: 'Does current interval overlap with the last merged interval?' },
      { token: '___2___', answer: 'max(merged[-1][1], end)', hint: 'Extend end boundary to cover both intervals.' },
    ],
    verificationSnippet: `assert merge_intervals([[1, 3], [2, 6], [8, 10]]) == [[1, 6], [8, 10]]`,
  },
  {
    id: 'bit-tricks',
    category: 'bit-math',
    title: 'Bitwise Kernighan & XOR Cancellation',
    summary: 'n & (n - 1) clears the lowest set bit; XOR cancels identical pairs.',
    whenToUse: ['Hamming Weight (Number of 1 Bits)', 'Missing Number', 'Single Number'],
    pitfalls: ['Operator precedence: always parenthesize (n & 1)'],
    timeComplexity: 'O(1) / O(k)',
    spaceComplexity: 'O(1)',
    fullCode: `def count_ones(n: int) -> int:
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count`,
    drillCodeWithPlaceholders: `def count_ones(n: int) -> int:
    count = 0
    while n:
        ___1___
        count += 1
    return count`,
    drillBlanks: [
      { token: '___1___', answer: 'n &= n - 1', hint: 'Clear the lowest set 1-bit in n.' },
    ],
    verificationSnippet: `assert count_ones(11) == 3
assert count_ones(0) == 0`,
  },
];

export const TEMPLATE_MAP = Object.fromEntries(
  TEMPLATES.map((t) => [t.id, t])
) as Record<string, PatternTemplate>;
