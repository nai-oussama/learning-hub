"""Test specs for every Big O problem, used to generate the ```judge blocks.

Each entry is keyed by (module folder, problem title). Inputs only: expected outputs are
computed by running the problem's verified Python solution (see gen_judge.py).

Signature fields:
  py       Python function name (snake_case). C uses it too unless "c" is given.
  name     name for C++, Java and JavaScript (defaults to camelCase of py)
  params   [name, type] or [name, type, {"java": "List<String>"}]
  returns  a type, or "void" with "inplace": index of the argument whose final value is checked
  compare  "exact" (default), "unordered" or "nested"
Design problems use "class", "ctor", "methods" and "cases" of {"init": [...], "ops": [[method, args], ...]}.
"""

import random

R = random.Random(2026)


def rand_list(n, lo, hi, seed):
    r = random.Random(seed)
    return [r.randint(lo, hi) for _ in range(n)]


SPECS = {
    # ------------------------------------------------------------ 01 getting started
    ("01-getting-started", "Running Sum"): {
        "py": "running_sum", "params": [["nums", "int[]"]], "returns": "int[]",
        "cases": [[[1, 2, 3, 4]], [[1, 1, 1, 1, 1]], [[3, -1, 2]], [[5]], [rand_list(500, -1000, 1000, 1)]],
    },
    ("01-getting-started", "FizzBuzz"): {
        "py": "fizz_buzz", "params": [["n", "int"]], "returns": "string[]",
        "cases": [[3], [5], [15], [1], [31]],
    },
    ("01-getting-started", "Product of Array Except Self"): {
        "py": "product_except_self", "params": [["nums", "int[]"]], "returns": "int[]",
        "cases": [[[1, 2, 3, 4]], [[-1, 1, 0, -3, 3]], [[2, 3]], [[0, 0]], [[2, 3, 4, 5, 6]]],
    },
    ("01-getting-started", "Rotate Array"): {
        "py": "rotate", "params": [["nums", "int[]"], ["k", "int"]], "returns": "void", "inplace": 0,
        "cases": [[[1, 2, 3, 4, 5, 6, 7], 3], [[-1, -100, 3, 99], 2], [[1, 2], 5], [[1], 0], [[1, 2, 3], 3]],
    },
    ("01-getting-started", "First Missing Positive"): {
        "py": "first_missing_positive", "params": [["nums", "int[]"]], "returns": "int",
        "cases": [[[1, 2, 0]], [[3, 4, -1, 1]], [[7, 8, 9, 11, 12]], [[1]], [[2, 2, 1, 1]], [[]]],
    },
    # ------------------------------------------------------------ 02 complexity
    ("02-complexity", "Contains Duplicate"): {
        "py": "contains_duplicate", "params": [["nums", "int[]"]], "returns": "bool",
        "cases": [[[1, 2, 3, 1]], [[1, 2, 3, 4]], [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], [[]], [[7]], [list(range(1000))]],
    },
    ("02-complexity", "Missing Number"): {
        "py": "missing_number", "params": [["nums", "int[]"]], "returns": "int",
        "cases": [[[3, 0, 1]], [[0, 1]], [[9, 6, 4, 2, 3, 5, 7, 0, 1]], [[1]], [[0]]],
    },
    ("02-complexity", "Maximum Subarray"): {
        "py": "max_subarray", "name": "maxSubArray", "params": [["nums", "int[]"]], "returns": "int",
        "cases": [[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], [[1]], [[5, 4, -1, 7, 8]], [[-3, -1, -2]], [rand_list(1000, -100, 100, 2)]],
    },
    ("02-complexity", "Fast Power"): {
        "py": "my_pow", "params": [["x", "double"], ["n", "int"]], "returns": "double",
        "cases": [[2.0, 10], [2.1, 3], [2.0, -2], [5.0, 0], [1.0000001, 2147483647], [-2.0, 3], [2.0, -2147483648]],
    },
    ("02-complexity", "Count Inversions"): {
        "py": "count_inversions", "params": [["nums", "int[]"]], "returns": "long",
        "cases": [[[2, 4, 1, 3, 5]], [[5, 4, 3, 2, 1]], [[1, 2, 3]], [[]], [[3, 3, 1]], [list(range(1500, 0, -1))], [rand_list(1500, 0, 10**6, 3)]],
    },
    # ------------------------------------------------------------ 03 recursion
    ("03-recursion", "Fibonacci Number"): {
        "py": "fib", "params": [["n", "int"]], "returns": "long",
        "cases": [[0], [1], [2], [10], [30], [90]],
    },
    ("03-recursion", "Valid Palindrome"): {
        "py": "is_palindrome", "params": [["s", "string"]], "returns": "bool",
        "cases": [["A man, a plan, a canal: Panama"], ["race a car"], [" "], ["0P"], ["Was it a car or a cat I saw?"]],
    },
    ("03-recursion", "Subsets"): {
        "py": "subsets", "params": [["nums", "int[]"]], "returns": "int[][]", "compare": "nested",
        "cases": [[[1, 2, 3]], [[0]], [[]], [[5, 1]], [list(range(8))]],
    },
    ("03-recursion", "Generate Parentheses"): {
        "py": "generate_parentheses", "name": "generateParenthesis", "params": [["n", "int"]], "returns": "string[]", "compare": "unordered",
        "cases": [[1], [2], [3], [5]],
    },
    ("03-recursion", "N-Queens Count"): {
        "py": "total_n_queens", "params": [["n", "int"]], "returns": "int",
        "cases": [[1], [2], [3], [4], [5], [6], [8], [9]],
    },
    # ------------------------------------------------------------ 04 arrays & strings
    ("04-arrays-strings", "Best Time to Buy and Sell Stock"): {
        "py": "max_profit", "params": [["prices", "int[]"]], "returns": "int",
        "cases": [[[7, 1, 5, 3, 6, 4]], [[7, 6, 4, 3, 1]], [[2, 4, 1]], [[1]], [[3, 3, 5, 0, 0, 3, 1, 4]]],
    },
    ("04-arrays-strings", "Move Zeroes"): {
        "py": "move_zeroes", "params": [["nums", "int[]"]], "returns": "void", "inplace": 0,
        "cases": [[[0, 1, 0, 3, 12]], [[0]], [[1, 2, 3]], [[0, 0, 1]], [[4, 0, 5, 0, 0, 6]]],
    },
    ("04-arrays-strings", "Container With Most Water"): {
        "py": "max_area", "params": [["height", "int[]"]], "returns": "int",
        "cases": [[[1, 8, 6, 2, 5, 4, 8, 3, 7]], [[1, 1]], [[4, 3, 2, 1, 4]], [[1, 2, 1]], [rand_list(1500, 0, 10000, 4)]],
    },
    ("04-arrays-strings", "Longest Substring Without Repeating Characters"): {
        "py": "length_of_longest_substring", "params": [["s", "string"]], "returns": "int",
        "cases": [["abcabcbb"], ["bbbbb"], ["pwwkew"], [""], ["dvdf"], ["abba"], ["abcdefghijklmnopqrstuvwxyz" * 20]],
    },
    ("04-arrays-strings", "Trapping Rain Water"): {
        "py": "trap", "params": [["height", "int[]"]], "returns": "long",
        "cases": [[[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], [[4, 2, 0, 3, 2, 5]], [[]], [[3, 0, 3]], [[1, 2, 3, 4]], [rand_list(1500, 0, 1000, 5)]],
    },
    ("04-arrays-strings", "Minimum Window Substring"): {
        "py": "min_window", "params": [["s", "string"], ["t", "string"]], "returns": "string",
        "cases": [["ADOBECODEBANC", "ABC"], ["a", "a"], ["a", "aa"], ["aa", "aa"], ["ab", "b"], ["cabwefgewcwaefgcf", "cae"], ["x" * 500 + "abc" + "y" * 500, "cba"]],
    },
    # ------------------------------------------------------------ 05 hashing
    ("05-hashing", "Valid Anagram"): {
        "py": "is_anagram", "params": [["s", "string"], ["t", "string"]], "returns": "bool",
        "cases": [["anagram", "nagaram"], ["rat", "car"], ["a", "ab"], ["", ""], ["aacc", "ccac"]],
    },
    ("05-hashing", "Ransom Note"): {
        "py": "can_construct", "params": [["note", "string"], ["magazine", "string"]], "returns": "bool",
        "cases": [["a", "b"], ["aa", "ab"], ["aa", "aab"], ["", "abc"], ["hello", "ohelxx"], ["code", "decoy"]],
    },
    ("05-hashing", "Group Anagrams"): {
        "py": "group_anagrams", "params": [["words", "string[]"]], "returns": "string[][]", "compare": "nested",
        "cases": [[["eat", "tea", "tan", "ate", "nat", "bat"]], [[""]], [["a"]], [["ab", "ba", "abc", "cab", "bca", "xyz"]]],
    },
    ("05-hashing", "Longest Consecutive Sequence"): {
        "py": "longest_consecutive", "params": [["nums", "int[]"]], "returns": "int",
        "cases": [[[100, 4, 200, 1, 3, 2]], [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], [[]], [[1, 2, 0, 1]], [[9, -1, -2, -3, 10]], [rand_list(1000, -500, 500, 6)]],
    },
    ("05-hashing", "Subarrays with Exactly K Distinct Values"): {
        "py": "subarrays_with_k_distinct", "params": [["nums", "int[]"], ["k", "int"]], "returns": "long",
        "cases": [[[1, 2, 1, 2, 3], 2], [[1, 2, 1, 3, 4], 3], [[1, 1, 1], 1], [[1, 2], 3], [rand_list(300, 1, 4, 7), 3]],
    },
    # ------------------------------------------------------------ 06 linked lists
    ("06-linked-lists", "Merge Two Sorted Lists"): {
        "py": "merge_two_lists", "params": [["a", "ListNode"], ["b", "ListNode"]], "returns": "ListNode",
        "cases": [[[1, 2, 4], [1, 3, 4]], [[], []], [[], [0]], [[5], [1, 2, 3]]],
    },
    ("06-linked-lists", "Palindrome Linked List"): {
        "py": "is_palindrome", "params": [["head", "ListNode"]], "returns": "bool",
        "cases": [[[1, 2, 2, 1]], [[1, 2]], [[1]], [[]], [[1, 2, 3, 2, 1]], [[1, 2, 3, 1]]],
    },
    ("06-linked-lists", "Remove Nth Node From End"): {
        "py": "remove_nth_from_end", "params": [["head", "ListNode"], ["n", "int"]], "returns": "ListNode",
        "cases": [[[1, 2, 3, 4, 5], 2], [[1], 1], [[1, 2], 1], [[1, 2], 2], [[1, 2, 3], 3]],
    },
    ("06-linked-lists", "Add Two Numbers"): {
        "py": "add_two_numbers", "params": [["a", "ListNode"], ["b", "ListNode"]], "returns": "ListNode",
        "cases": [[[2, 4, 3], [5, 6, 4]], [[0], [0]], [[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]], [[5], [5]]],
    },
    ("06-linked-lists", "Reverse Nodes in k-Group"): {
        "py": "reverse_k_group", "params": [["head", "ListNode"], ["k", "int"]], "returns": "ListNode",
        "cases": [[[1, 2, 3, 4, 5], 2], [[1, 2, 3, 4, 5], 3], [[1, 2, 3, 4, 5], 1], [[1, 2, 3, 4, 5, 6], 3], [[1], 2]],
    },
    ("06-linked-lists", "Merge k Sorted Lists"): {
        "py": "merge_k_lists", "params": [["lists", "ListNode[]"]], "returns": "ListNode",
        "cases": [[[[1, 4, 5], [1, 3, 4], [2, 6]]], [[]], [[[]]], [[[], [1], []]],
                  [[sorted(rand_list(10, 0, 1000, 100 + i)) for i in range(30)]]],
    },
    # ------------------------------------------------------------ 07 stacks & queues
    ("07-stacks-queues", "Backspace String Compare"): {
        "py": "backspace_compare", "params": [["s", "string"], ["t", "string"]], "returns": "bool",
        "cases": [["ab#c", "ad#c"], ["ab##", "c#d#"], ["a#c", "b"], ["###", ""], ["a##b", "#b"], ["abc#", "ab#"]],
    },
    ("07-stacks-queues", "Queue Using Two Stacks"): {
        "class": "MyQueue", "ctor": [],
        "methods": {"push": [[["x", "int"]], "void"], "pop": [[], "int"], "peek": [[], "int"], "empty": [[], "bool"]},
        "cases": [
            {"init": [], "ops": [["push", [1]], ["push", [2]], ["peek", []], ["pop", []], ["empty", []], ["push", [3]], ["push", [4]], ["pop", []], ["pop", []], ["peek", []], ["pop", []], ["empty", []]]},
            {"init": [], "ops": [["empty", []], ["push", [7]], ["pop", []], ["empty", []]]},
        ],
    },
    ("07-stacks-queues", "Min Stack"): {
        "class": "MinStack", "ctor": [],
        "methods": {"push": [[["x", "int"]], "void"], "pop": [[], "void"], "top": [[], "int"], "get_min": [[], "int"]},
        "cases": [
            {"init": [], "ops": [["push", [-2]], ["push", [0]], ["push", [-3]], ["get_min", []], ["pop", []], ["top", []], ["get_min", []],
                                 ["push", [-2]], ["push", [-2]], ["pop", []], ["get_min", []], ["pop", []], ["get_min", []], ["pop", []], ["get_min", []], ["top", []]]},
        ],
    },
    ("07-stacks-queues", "Daily Temperatures"): {
        "py": "daily_temperatures", "params": [["temps", "int[]"]], "returns": "int[]",
        "cases": [[[73, 74, 75, 71, 69, 72, 76, 73]], [[30, 40, 50, 60]], [[30, 60, 90]], [[90, 80, 70]], [[50, 50, 51]]],
    },
    ("07-stacks-queues", "Largest Rectangle in Histogram"): {
        "py": "largest_rectangle", "name": "largestRectangleArea", "params": [["heights", "int[]"]], "returns": "long",
        "cases": [[[2, 1, 5, 6, 2, 3]], [[2, 4]], [[1]], [[]], [[3, 3, 3]], [[6, 2, 5, 4, 5, 1, 6]], [rand_list(300, 0, 20, 8)]],
    },
    ("07-stacks-queues", "Sliding Window Maximum"): {
        "py": "max_sliding_window", "params": [["nums", "int[]"], ["k", "int"]], "returns": "int[]",
        "cases": [[[1, 3, -1, -3, 5, 3, 6, 7], 3], [[1], 1], [[9, 8, 7, 6], 2], [[1, 2, 3, 4], 4], [[4, 4, 4, 1], 2], [rand_list(500, -100, 100, 9), 25]],
    },
    # ------------------------------------------------------------ 08 sorting & searching
    ("08-sorting-searching", "Binary Search"): {
        "py": "search", "params": [["nums", "int[]"], ["target", "int"]], "returns": "int",
        "cases": [[[-1, 0, 3, 5, 9, 12], 9], [[-1, 0, 3, 5, 9, 12], 2], [[5], 5], [[5], -5], [[1, 3], 3], [[], 1], [list(range(0, 2000, 2)), 1998]],
    },
    ("08-sorting-searching", "Merge Sorted Array"): {
        "py": "merge", "params": [["a", "int[]"], ["m", "int"], ["b", "int[]"], ["n", "int"]], "returns": "void", "inplace": 0,
        "cases": [[[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], [[1], 1, [], 0], [[0], 0, [1], 1], [[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3]],
    },
    ("08-sorting-searching", "Sort Colors"): {
        "py": "sort_colors", "params": [["nums", "int[]"]], "returns": "void", "inplace": 0,
        "cases": [[[2, 0, 2, 1, 1, 0]], [[2, 0, 1]], [[0]], [[1, 1]], [[2, 2, 0, 0]], [rand_list(300, 0, 2, 10)]],
    },
    ("08-sorting-searching", "Search in Rotated Sorted Array"): {
        "py": "search_rotated", "params": [["nums", "int[]"], ["target", "int"]], "returns": "int",
        "cases": [[[4, 5, 6, 7, 0, 1, 2], 0], [[4, 5, 6, 7, 0, 1, 2], 3], [[1], 0], [[1], 1], [[3, 1], 1], [[5, 1, 3], 5], [[6, 7, 8, 1, 2, 3, 4, 5], 8]],
    },
    ("08-sorting-searching", "Koko Eating Bananas"): {
        "py": "min_eating_speed", "params": [["piles", "int[]"], ["h", "int"]], "returns": "int",
        "cases": [[[3, 6, 7, 11], 8], [[30, 11, 23, 4, 20], 5], [[30, 11, 23, 4, 20], 6], [[1], 1], [[1000000000], 2], [[312884470], 312884469]],
    },
    ("08-sorting-searching", "Median of Two Sorted Arrays"): {
        "py": "find_median", "name": "findMedianSortedArrays", "params": [["a", "int[]"], ["b", "int[]"]], "returns": "double",
        "cases": [[[1, 3], [2]], [[1, 2], [3, 4]], [[], [1]], [[2], []], [[1, 2, 3], [4, 5, 6, 7]], [[1, 1], [1, 1]],
                  [sorted(rand_list(13, -100, 100, 11)), sorted(rand_list(8, -100, 100, 12))]],
    },
    ("08-sorting-searching", "Split Array to Minimize the Largest Sum"): {
        "py": "split_array", "params": [["nums", "int[]"], ["k", "int"]], "returns": "long",
        "cases": [[[7, 2, 5, 10, 8], 2], [[1, 2, 3, 4, 5], 2], [[1, 4, 4], 3], [[10], 1], [[2, 3, 1, 2, 4, 3], 5], [[0, 0, 0], 2],
                  [rand_list(40, 0, 50, 13), 6]],
    },
    # ------------------------------------------------------------ 09 trees
    ("09-trees", "Maximum Depth of Binary Tree"): {
        "py": "max_depth", "params": [["root", "TreeNode"]], "returns": "int",
        "cases": [[[3, 9, 20, None, None, 15, 7]], [[1, None, 2]], [[]], [[0]], [[1, 2, None, 3, None, 4]]],
    },
    ("09-trees", "Invert Binary Tree"): {
        "py": "invert_tree", "params": [["root", "TreeNode"]], "returns": "TreeNode",
        "cases": [[[4, 2, 7, 1, 3, 6, 9]], [[2, 1, 3]], [[]], [[1, 2]]],
    },
    ("09-trees", "Validate Binary Search Tree"): {
        "py": "is_valid_bst", "name": "isValidBST", "params": [["root", "TreeNode"]], "returns": "bool",
        "cases": [[[2, 1, 3]], [[5, 1, 4, None, None, 3, 6]], [[5, 4, 6, None, None, 3, 7]], [[1, 1]], [[]], [[10, 5, 15, 3, 7, 12, 20]], [[2147483647]]],
    },
    ("09-trees", "Binary Tree Right Side View"): {
        "py": "right_side_view", "params": [["root", "TreeNode"]], "returns": "int[]",
        "cases": [[[1, 2, 3, None, 5, None, 4]], [[1, None, 3]], [[]], [[1, 2, 3, 4]], [[1, 2]]],
    },
    ("09-trees", "Lowest Common Ancestor"): {
        "py": "lowest_common_ancestor", "params": [["root", "TreeNode"], ["p", "int"], ["q", "int"]], "returns": "int",
        "cases": [[[3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 5, 1], [[3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 5, 4],
                  [[3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 6, 4], [[3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 7, 8], [[1, 2], 1, 2]],
    },
    ("09-trees", "Binary Tree Maximum Path Sum"): {
        "py": "max_path_sum", "params": [["root", "TreeNode"]], "returns": "int",
        "cases": [[[1, 2, 3]], [[-10, 9, 20, None, None, 15, 7]], [[-3]], [[2, -1]], [[5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1]], [[-1, -2, -3]]],
    },
    ("09-trees", "Serialize and Deserialize a Binary Tree"): {
        "py": "serialize", "roundtrip": ["serialize", "deserialize"], "params": [["root", "TreeNode"]], "returns": "TreeNode",
        "cases": [[[1, 2, 3, None, None, 4, 5]], [[]], [[1]], [[-5, None, -7]], [[1, 2, None, 3, None, 4]]],
    },
    # ------------------------------------------------------------ 10 heaps & tries
    ("10-heaps-tries", "Last Stone Weight"): {
        "py": "last_stone_weight", "params": [["stones", "int[]"]], "returns": "int",
        "cases": [[[2, 7, 4, 1, 8, 1]], [[1]], [[3, 3]], [[10, 4, 2, 10]], [[9, 3, 2, 10]]],
    },
    ("10-heaps-tries", "Kth Largest in a Stream"): {
        "class": "KthLargest", "ctor": [["k", "int"], ["nums", "int[]"]],
        "methods": {"add": [[["x", "int"]], "int"]},
        "cases": [
            {"init": [3, [4, 5, 8, 2]], "ops": [["add", [3]], ["add", [5]], ["add", [10]], ["add", [9]], ["add", [4]]]},
            {"init": [1, []], "ops": [["add", [-3]], ["add", [-2]], ["add", [-4]]]},
        ],
    },
    ("10-heaps-tries", "Top K Frequent Elements"): {
        "py": "top_k_frequent", "params": [["nums", "int[]"], ["k", "int"]], "returns": "int[]", "compare": "unordered",
        "cases": [[[1, 1, 1, 2, 2, 3], 2], [[1], 1], [[4, 4, 4, 5, 5, 6, 6, 6, 6], 2], [[-1, -1, 7], 1]],
    },
    ("10-heaps-tries", "Word Dictionary with Wildcards"): {
        "class": "WordDictionary", "ctor": [],
        "methods": {"add_word": [[["word", "string"]], "void"], "search": [[["pattern", "string"]], "bool"]},
        "cases": [
            {"init": [], "ops": [["add_word", ["bad"]], ["add_word", ["dad"]], ["add_word", ["mad"]], ["add_word", ["badge"]],
                                 ["search", ["pad"]], ["search", ["bad"]], ["search", [".ad"]], ["search", ["b.."]], ["search", ["b..."]],
                                 ["search", ["b...."]], ["search", ["...."]], ["search", ["..."]], ["search", [""]]]},
        ],
    },
    ("10-heaps-tries", "Running Median"): {
        "class": "MedianFinder", "ctor": [],
        "methods": {"add_num": [[["x", "int"]], "void"], "find_median": [[], "double"]},
        "cases": [
            {"init": [], "ops": [["add_num", [1]], ["add_num", [2]], ["find_median", []], ["add_num", [3]], ["find_median", []],
                                 ["add_num", [-5]], ["add_num", [100]], ["find_median", []]]},
            {"init": [], "ops": [op for x in rand_list(40, -1000, 1000, 14) for op in (["add_num", [x]], ["find_median", []])]},
        ],
    },
    ("10-heaps-tries", "Word Search in a Grid"): {
        "py": "find_words", "params": [["board", "char[][]"], ["words", "string[]"]], "returns": "string[]", "compare": "unordered",
        "cases": [[[list("oaan"), list("etae"), list("ihkr"), list("iflv")], ["oath", "pea", "eat", "rain"]],
                  [[list("ab"), list("cd")], ["abcb", "abdc", "acdb", "ab"]],
                  [[list("a")], ["a", "aa"]]],
    },
    # ------------------------------------------------------------ 11 graphs
    ("11-graphs", "Flood Fill"): {
        "py": "flood_fill", "params": [["image", "int[][]"], ["sr", "int"], ["sc", "int"], ["color", "int"]], "returns": "int[][]",
        "cases": [[[[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2], [[[0, 0, 0], [0, 0, 0]], 0, 0, 0], [[[0, 1], [1, 0]], 0, 0, 3]],
    },
    ("11-graphs", "Does a Path Exist?"): {
        "py": "valid_path", "params": [["n", "int"], ["edges", "int[][]"], ["source", "int"], ["destination", "int"]], "returns": "bool",
        "cases": [[3, [[0, 1], [1, 2], [2, 0]], 0, 2], [6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5], [1, [], 0, 0], [4, [[0, 1], [2, 3]], 1, 0],
                  [500, [[i, i + 1] for i in range(499)], 0, 499]],
    },
    ("11-graphs", "Number of Islands"): {
        "py": "num_islands", "params": [["grid", "char[][]"]], "returns": "int",
        "cases": [[[list(r) for r in ["11110", "11010", "11000", "00000"]]], [[list(r) for r in ["11000", "11000", "00100", "00011"]]],
                  [[list(r) for r in ["1010101", "0101010", "1010101"]]], [[list("0")]], [[list("1")]]],
    },
    ("11-graphs", "Course Schedule"): {
        "py": "find_order", "params": [["n", "int"], ["prerequisites", "int[][]"]], "returns": "int[]",
        "note": "cases have exactly one valid order (or none), so any correct algorithm gives the same answer",
        "cases": [[2, [[1, 0]]], [4, [[1, 0], [2, 1], [3, 2]]], [1, []], [2, [[1, 0], [0, 1]]], [3, [[0, 1], [1, 2], [2, 0]]], [3, [[2, 0], [1, 2]]]],
    },
    ("11-graphs", "Network Delay Time"): {
        "py": "network_delay_time", "params": [["times", "int[][]"], ["n", "int"], ["k", "int"]], "returns": "int",
        "cases": [[[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], [[[1, 2, 1]], 2, 1], [[[1, 2, 1]], 2, 2], [[[1, 2, 5], [1, 3, 1], [3, 2, 1]], 3, 1], [[[1, 2, 1], [2, 3, 2], [1, 3, 4]], 3, 1]],
    },
    ("11-graphs", "Redundant Connection"): {
        "py": "find_redundant_connection", "params": [["edges", "int[][]"]], "returns": "int[]",
        "cases": [[[[1, 2], [1, 3], [2, 3]]], [[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]], [[[3, 4], [1, 2], [2, 4], [3, 5], [2, 5]]]],
    },
    ("11-graphs", "Word Ladder"): {
        "py": "ladder_length", "params": [["begin_word", "string"], ["end_word", "string"], ["word_list", "string[]", {"java": "List<String>"}]], "returns": "int",
        "cases": [["hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]], ["hit", "cog", ["hot", "dot", "dog", "lot", "log"]], ["a", "c", ["a", "b", "c"]],
                  ["hot", "dog", ["hot", "dog"]], ["lost", "cost", ["most", "fist", "lost", "cost", "fish"]]],
    },
    ("11-graphs", "Swim in Rising Water"): {
        "py": "swim_in_water", "params": [["grid", "int[][]"]], "returns": "int",
        "cases": [[[[0, 2], [1, 3]]], [[[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]], [[[0]]], [[[3, 2], [0, 1]]],
                  [(lambda cells: [cells[i * 12:(i + 1) * 12] for i in range(12)])(random.Random(15).sample(range(144), 144))]],
    },
    # ------------------------------------------------------------ 12 dynamic programming
    ("12-dynamic-programming", "Pascal's Triangle"): {
        "py": "generate", "params": [["n", "int"]], "returns": "int[][]",
        "cases": [[1], [2], [5], [10]],
    },
    ("12-dynamic-programming", "Counting Bits"): {
        "py": "count_bits", "params": [["n", "int"]], "returns": "int[]",
        "cases": [[0], [2], [5], [64]],
    },
    ("12-dynamic-programming", "Decode Ways"): {
        "py": "num_decodings", "params": [["s", "string"]], "returns": "long",
        "cases": [["12"], ["226"], ["06"], ["10"], ["2101"], ["11106"], ["1" * 40], ["30"]],
    },
    ("12-dynamic-programming", "Word Break"): {
        "py": "word_break", "params": [["s", "string"], ["words", "string[]", {"java": "List<String>"}]], "returns": "bool",
        "cases": [["leetcode", ["leet", "code"]], ["applepenapple", ["apple", "pen"]], ["catsandog", ["cats", "dog", "sand", "and", "cat"]],
                  ["", ["a"]], ["a" * 150 + "b", ["a", "aa", "aaa", "aaaa", "aaaaa"]]],
    },
    ("12-dynamic-programming", "Maximum Product Subarray"): {
        "py": "max_product", "params": [["nums", "int[]"]], "returns": "long",
        "cases": [[[2, 3, -2, 4]], [[-2, 0, -1]], [[-2, 3, -4]], [[-2]], [[0, 2]], [[-1, -2, -3, 0, 4, -5, -6]]],
    },
    ("12-dynamic-programming", "Edit Distance"): {
        "py": "min_distance", "params": [["word1", "string"], ["word2", "string"]], "returns": "int",
        "cases": [["horse", "ros"], ["intention", "execution"], ["", "abc"], ["abc", ""], ["same", "same"], ["kitten", "sitting"], ["ab" * 200, "ba" * 200]],
    },
    ("12-dynamic-programming", "Regular Expression Matching"): {
        "py": "is_match", "params": [["s", "string"], ["p", "string"]], "returns": "bool",
        "cases": [["aa", "a"], ["aa", "a*"], ["ab", ".*"], ["aab", "c*a*b"], ["mississippi", "mis*is*p*."], ["mississippi", "mis*is*ip*."],
                  ["", "a*b*"], ["ab", ".*c"], ["aaa", "ab*a*c*a"], ["a" * 30 + "b", "a*" * 15 + "c"]],
    },
    # ------------------------------------------------------------ 13 greedy, backtracking & bits
    ("13-greedy-backtracking", "Single Number"): {
        "py": "single_number", "params": [["nums", "int[]"]], "returns": "int",
        "cases": [[[2, 2, 1]], [[4, 1, 2, 1, 2]], [[1]], [[-3, 7, 7]]],
    },
    ("13-greedy-backtracking", "Assign Cookies"): {
        "py": "find_content_children", "params": [["greed", "int[]"], ["cookies", "int[]"]], "returns": "int",
        "cases": [[[1, 2, 3], [1, 1]], [[1, 2], [1, 2, 3]], [[10, 9, 8, 7], [5, 6, 7, 8]], [[], [1]], [[1], []]],
    },
    ("13-greedy-backtracking", "Merge Intervals"): {
        "py": "merge", "params": [["intervals", "int[][]"]], "returns": "int[][]",
        "cases": [[[[1, 3], [2, 6], [8, 10], [15, 18]]], [[[1, 4], [4, 5]]], [[[1, 4], [0, 4]]], [[[1, 4], [2, 3]]], [[[5, 7]]]],
    },
    ("13-greedy-backtracking", "Jump Game"): {
        "py": "can_jump", "params": [["nums", "int[]"]], "returns": "bool",
        "cases": [[[2, 3, 1, 1, 4]], [[3, 2, 1, 0, 4]], [[0]], [[2, 0, 0]], [[1, 0, 1, 0]], [[1] * 1000]],
    },
    ("13-greedy-backtracking", "Permutations Without Duplicates"): {
        "py": "permute_unique", "params": [["nums", "int[]"]], "returns": "int[][]", "compare": "unordered",
        "cases": [[[1, 1, 2]], [[1, 2, 3]], [[2, 2, 2]], [[1]], [[3, 3, 0, 3]]],
    },
    ("13-greedy-backtracking", "Combination Sum"): {
        "py": "combination_sum", "params": [["candidates", "int[]"], ["target", "int"]], "returns": "int[][]", "compare": "nested",
        "cases": [[[2, 3, 6, 7], 7], [[2, 3, 5], 8], [[2], 1], [[1], 2], [[3, 5, 7, 11, 13], 30]],
    },
    ("13-greedy-backtracking", "Candy"): {
        "py": "candy", "params": [["ratings", "int[]"]], "returns": "int",
        "cases": [[[1, 0, 2]], [[1, 2, 2]], [[1, 3, 2, 2, 1]], [[5]], [[1, 2, 3, 4, 5]], [[5, 4, 3, 2, 1]], [[1, 3, 4, 5, 2]]],
    },
    ("13-greedy-backtracking", "Sudoku Solver"): {
        "py": "solve_sudoku", "params": [["board", "char[][]"]], "returns": "void", "inplace": 0,
        "cases": [[[list(r) for r in ["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"]]],
                  [[list(r) for r in ["..9748...", "7........", ".2.1.9...", "..7...24.", ".64.1.59.", ".98...3..", "...8.3.2.", "........6", "...2759.."]]],
                  [[list(r) for r in ["8........", "..36.....", ".7..9.2..", ".5...7...", "....457..", "...1...3.", "..1....68", "..85...1.", ".9....4.."]]]],
    },
    # ------------------------------------------------------------ 14 interview prep
    ("14-interview-prep", "Majority Element"): {
        "py": "majority_element", "params": [["nums", "int[]"]], "returns": "int",
        "cases": [[[3, 2, 3]], [[2, 2, 1, 1, 1, 2, 2]], [[7]], [[1, 5, 5, 1, 5]]],
    },
    ("14-interview-prep", "Squares of a Sorted Array"): {
        "py": "sorted_squares", "params": [["nums", "int[]"]], "returns": "int[]",
        "cases": [[[-4, -1, 0, 3, 10]], [[-7, -3, 2, 3, 11]], [[1]], [[-5, -3, -1]]],
    },
    ("14-interview-prep", "Find the Duplicate Number"): {
        "py": "find_duplicate", "params": [["nums", "int[]"]], "returns": "int",
        "cases": [[[1, 3, 4, 2, 2]], [[3, 1, 3, 4, 2]], [[3, 3, 3, 3, 3]], [[1, 1]], [[2, 5, 9, 6, 9, 3, 8, 9, 7, 1]]],
    },
    ("14-interview-prep", "Minimum Arrows to Burst Balloons"): {
        "py": "find_min_arrow_shots", "params": [["points", "int[][]"]], "returns": "int",
        "cases": [[[[10, 16], [2, 8], [1, 6], [7, 12]]], [[[1, 2], [3, 4], [5, 6], [7, 8]]], [[[1, 2], [2, 3], [3, 4], [4, 5]]],
                  [[[-2147483648, 2147483647]]], [[[1, 10], [2, 3], [4, 5]]]],
    },
    ("14-interview-prep", "Range Sums with Updates"): {
        "class": "NumArray", "ctor": [["nums", "int[]"]],
        "methods": {"update": [[["i", "int"], ["value", "int"]], "void"], "sum_range": [[["left", "int"], ["right", "int"]], "long"]},
        "cases": [
            {"init": [[1, 3, 5]], "ops": [["sum_range", [0, 2]], ["update", [1, 2]], ["sum_range", [0, 2]], ["sum_range", [1, 1]]]},
            {"init": [rand_list(50, -100, 100, 16)],
             "ops": [(["update", [R.randrange(50), R.randint(-100, 100)]] if R.random() < 0.5 else
                      (lambda l: ["sum_range", [l, R.randrange(l, 50)]])(R.randrange(50))) for _ in range(40)]},
        ],
    },
    ("14-interview-prep", "Count of Smaller Numbers After Self"): {
        "py": "count_smaller", "params": [["nums", "int[]"]], "returns": "int[]",
        "cases": [[[5, 2, 6, 1]], [[-1]], [[-1, -1]], [[]], [rand_list(300, -50, 50, 17)]],
    },
    ("14-interview-prep", "Longest Valid Parentheses"): {
        "py": "longest_valid_parentheses", "params": [["s", "string"]], "returns": "int",
        "cases": [["(()"], [")()())"], [""], ["()(()"], ["()(())"], ["((()))())("]] +
                 [["".join(random.Random(18 + i).choice("()") for _ in range(40))] for i in range(4)],
    },
}
